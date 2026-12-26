// Signed, stateless session cookies. Checking one needs no database query,
// which keeps the dashboard fast.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export const SESSION_COOKIE = "resume_os_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

export type SessionUser = { id: string; name: string; email: string };

export class AuthNotConfiguredError extends Error {}

let cachedSecret: string | undefined;

function getSecret(): string {
  if (cachedSecret) return cachedSecret;

  const configured = process.env.AUTH_SECRET;

  if (configured) {
    if (configured.length < 32) {
      throw new AuthNotConfiguredError("AUTH_SECRET must be at least 32 characters long.");
    }
    return (cachedSecret = configured);
  }

  if (process.env.VERCEL) {
    throw new AuthNotConfiguredError("AUTH_SECRET is missing. Add it in your Vercel environment variables.");
  }

  // Local use: create a secret once and keep it, so restarts don't log everyone out.
  const directory = path.join(/*turbopackIgnore: true*/ process.cwd(), ".data");
  const file = path.join(directory, "session-secret");
  mkdirSync(directory, { recursive: true });

  try {
    writeFileSync(file, randomBytes(32).toString("hex"), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }

  return (cachedSecret = readFileSync(file, "utf8").trim());
}

export function assertSessionConfigured(): void {
  getSecret();
}

function sign(payload: string): Buffer {
  return createHmac("sha256", getSecret()).update(payload).digest();
}

export function createSessionToken(user: SessionUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    })
  ).toString("base64url");

  return `${payload}.${sign(payload).toString("base64url")}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;

  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length > 0) return null;

  try {
    const expected = sign(payload);
    const received = Buffer.from(signature, "base64url");

    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
      return null;
    }

    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));

    if (typeof data.exp !== "number" || data.exp <= Date.now() / 1000) return null;

    return { id: data.id, name: data.name, email: data.email };
  } catch (error) {
    if (error instanceof AuthNotConfiguredError) console.error(error.message);
    return null;
  }
}
