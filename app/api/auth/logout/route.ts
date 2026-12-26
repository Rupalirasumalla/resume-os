import { NextResponse } from "next/server";
import { errorResponse, readJson, setSessionCookie } from "@/lib/auth/http";

export async function POST(request: Request) {
  if (!(await readJson(request))) return errorResponse("Invalid request.", 400);

  return setSessionCookie(NextResponse.json({ success: true }), request, "", 0);
}
