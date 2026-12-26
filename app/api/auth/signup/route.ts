import { errorResponse, readJson, serverErrorResponse, signedInResponse } from "@/lib/auth/http";
import { hashPassword } from "@/lib/auth/password";
import { assertSessionConfigured } from "@/lib/auth/session";
import { createUser } from "@/lib/auth/users";
import { isValidEmail, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, normalizeEmail } from "@/lib/auth/validation";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return errorResponse("Invalid request.", 400);

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || name.length > 60) return errorResponse("Enter your name (up to 60 characters).", 400);
  if (!isValidEmail(email)) return errorResponse("Enter a valid email address.", 400);
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    return errorResponse(`Use a password of ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.`, 400);
  }

  try {
    assertSessionConfigured(); // fail before creating an account nobody can use

    const user = await createUser({ name, email, passwordHash: await hashPassword(password) });
    if (!user) return errorResponse("An account with this email already exists. Log in instead.", 409);

    return signedInResponse(request, user, 201);
  } catch (error) {
    return serverErrorResponse(error);
  }
}
