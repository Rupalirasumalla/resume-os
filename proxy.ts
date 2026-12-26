// Runs before these pages render: keeps signed-out visitors off the dashboard
// and sends signed-in users straight to it.
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";

export function proxy(request: NextRequest) {
  const user = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");

  if (isDashboard && !user) return NextResponse.redirect(new URL("/login", request.url));
  if (!isDashboard && user) return NextResponse.redirect(new URL("/dashboard", request.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
