import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import UserProvider from "@/components/auth/UserProvider";
import { getCurrentUser } from "@/lib/auth/server";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div role="status" className="flex min-h-screen items-center justify-center bg-cream text-sm text-mocha">
          Opening your dashboard…
        </div>
      }
    >
      <SignedIn>{children}</SignedIn>
    </Suspense>
  );
}

// The proxy already redirects signed-out visitors; this checks again next to
// the content itself.
async function SignedIn({ children }: { children: ReactNode }) {
  // The session expiry depends on the current time, so check it on real
  // requests only, never while prerendering.
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <UserProvider key={user.id} user={user}>
      {children}
    </UserProvider>
  );
}
