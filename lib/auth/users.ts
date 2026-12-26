// Account storage.
// - DATABASE_URL (or POSTGRES_URL) set: Postgres. Required on Vercel.
// - Otherwise: a JSON file in .data/, so local development needs no setup.
import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

export type UserRecord = {
  id: string;
  name: string;
  email: string; // always lower case
  passwordHash: string;
  createdAt: string;
};

type NewUser = Pick<UserRecord, "name" | "email" | "passwordHash">;

export class UserStoreNotConfiguredError extends Error {}

const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;

// Kept on globalThis so hot reloading in development reuses them.
const shared = globalThis as typeof globalThis & {
  resumeOsPool?: Pool;
  resumeOsSchema?: Promise<unknown>;
  resumeOsFileQueue?: Promise<unknown>;
};

/* ---------- Postgres ---------- */

async function database(): Promise<Pool> {
  if (!shared.resumeOsPool) {
    shared.resumeOsPool = new Pool({
      connectionString: databaseUrl,
      max: 5,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 10_000,
    });
    // Without a listener, a dropped idle connection would crash the process.
    shared.resumeOsPool.on("error", (error) => console.error("Database connection error:", error.message));
  }

  shared.resumeOsSchema ??= shared.resumeOsPool
    .query(
      `CREATE TABLE IF NOT EXISTS resume_os_users (
         id uuid PRIMARY KEY,
         name text NOT NULL,
         email text NOT NULL UNIQUE,
         password_hash text NOT NULL,
         created_at timestamptz NOT NULL DEFAULT now()
       )`
    )
    .catch((error) => {
      shared.resumeOsSchema = undefined; // try again on the next request
      throw error;
    });

  await shared.resumeOsSchema;
  return shared.resumeOsPool;
}

/* ---------- Local JSON file ---------- */

function usersFile(): string {
  if (process.env.VERCEL) {
    throw new UserStoreNotConfiguredError("DATABASE_URL is missing. Vercel cannot keep accounts in local files.");
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), ".data", "users.json");
}

async function readFileUsers(): Promise<UserRecord[]> {
  try {
    return JSON.parse(await fs.readFile(usersFile(), "utf8")) as UserRecord[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error; // never overwrite a file we could not read
  }
}

async function writeFileUsers(users: UserRecord[]): Promise<void> {
  const file = usersFile();
  const temporary = `${file}.${randomUUID()}.tmp`;
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(temporary, JSON.stringify(users, null, 2), { mode: 0o600 });

  // Windows can briefly lock the target file (antivirus, indexing), so retry.
  for (let attempt = 1; ; attempt++) {
    try {
      await fs.rename(temporary, file);
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (attempt >= 5 || (code !== "EPERM" && code !== "EACCES")) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 50));
    }
  }
}

// One write at a time, so two sign-ups can't overwrite each other.
function withFileLock<T>(task: () => Promise<T>): Promise<T> {
  const result = (shared.resumeOsFileQueue ?? Promise.resolve()).then(task);
  shared.resumeOsFileQueue = result.catch(() => undefined);
  return result;
}

/* ---------- Public API ---------- */

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  if (databaseUrl) {
    const pool = await database();
    const { rows } = await pool.query<UserRecord>(
      `SELECT id, name, email, password_hash AS "passwordHash", created_at AS "createdAt"
         FROM resume_os_users WHERE email = $1`,
      [email]
    );
    return rows[0] ?? null;
  }

  return (await readFileUsers()).find((user) => user.email === email) ?? null;
}

/** Returns null when the email is already registered. */
export async function createUser(input: NewUser): Promise<UserRecord | null> {
  const user: UserRecord = { id: randomUUID(), createdAt: new Date().toISOString(), ...input };

  if (databaseUrl) {
    const pool = await database();
    const { rowCount } = await pool.query(
      `INSERT INTO resume_os_users (id, name, email, password_hash, created_at)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`,
      [user.id, user.name, user.email, user.passwordHash, user.createdAt]
    );
    return rowCount === 1 ? user : null;
  }

  return withFileLock(async () => {
    const users = await readFileUsers();
    if (users.some((existing) => existing.email === user.email)) return null;
    await writeFileUsers([...users, user]);
    return user;
  });
}
