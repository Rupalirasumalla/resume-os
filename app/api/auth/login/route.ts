import { errorResponse, readJson, serverErrorResponse, signedInResponse } from "@/lib/auth/http";
import { verifyPassword } from "@/lib/auth/password";
import { assertSessionConfigured } from "@/lib/auth/session";
import { findUserByEmail } from "@/lib/auth/users";
import { MAX_PASSWORD_LENGTH, normalizeEmail } from "@/lib/auth/validation";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return errorResponse("Invalid request.", 400);

  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password || password.length > MAX_PASSWORD_LENGTH) {
    return errorResponse("Incorrect email or password.", 401);
  }

  try {
    assertSessionConfigured();

    const user = await findUserByEmail(email);
    const valid = await verifyPassword(password, user?.passwordHash);
    if (!user || !valid) return errorResponse("Incorrect email or password.", 401);

    return signedInResponse(request, user);
  } catch (error) {
    return serverErrorResponse(error);
  }
}
