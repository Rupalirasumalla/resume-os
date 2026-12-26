// Lets other open tabs know that someone logged in or out.
export const AUTH_CHANGE_KEY = "resume-os-auth-changed";

export function announceAuthChange(): void {
  try {
    localStorage.setItem(AUTH_CHANGE_KEY, String(Date.now()));
  } catch {
    // Storage can be blocked; this is only a convenience.
  }
}
