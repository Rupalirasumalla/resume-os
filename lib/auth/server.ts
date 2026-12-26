// Helpers for server components and route handlers.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken, type SessionUser } from "./session";

export async function getCurrentUser(): Promise<SessionUser | null> {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/** For API routes: returns a 401 response when nobody is logged in, otherwise null. */
export async function rejectIfSignedOut(): Promise<NextResponse | null> {
  if (await getCurrentUser()) return null;

  const error = "Your session has ended. Please log in again.";
  return NextResponse.json({ success: false, error, message: error }, { status: 401 });
}
