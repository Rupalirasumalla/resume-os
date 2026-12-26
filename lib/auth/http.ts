// Shared by the sign-up, log-in and log-out routes.
import { NextResponse } from "next/server";
import { AuthNotConfiguredError, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE, type SessionUser } from "./session";
import { UserStoreNotConfiguredError } from "./users";

export function errorResponse(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

/**
 * Only accepts JSON requests. Another website cannot send one without the
 * browser blocking it first, which protects these routes against CSRF.
 */
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;

  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

// Secure cookies are dropped over plain http (for example when testing from a
// phone on your network), so match the protocol the request actually used.
function isHttps(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  return (forwarded ?? new URL(request.url).protocol.replace(":", "")) === "https";
}

export function setSessionCookie(response: NextResponse, request: Request, value: string, maxAge: number) {
  response.cookies.set(SESSION_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps(request),
    path: "/",
    maxAge,
  });
  return response;
}

export function signedInResponse(request: Request, user: SessionUser, status = 200) {
  const response = NextResponse.json({ success: true }, { status });
  return setSessionCookie(response, request, createSessionToken(user), SESSION_MAX_AGE);
}

export function serverErrorResponse(error: unknown) {
  console.error("Authentication error:", error);

  if (error instanceof AuthNotConfiguredError || error instanceof UserStoreNotConfiguredError) {
    return errorResponse(`Accounts are not set up on this server yet. ${error.message}`, 500);
  }

  return errorResponse("We could not reach the account service. Please try again.", 503);
}
