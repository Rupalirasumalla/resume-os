"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import type { SessionUser } from "@/lib/auth/session";
import { setWorkspaceOwner } from "@/lib/workspace";
import { AUTH_CHANGE_KEY } from "./authEvents";

const UserContext = createContext<SessionUser | null>(null);

export default function UserProvider({ user, children }: { user: SessionUser; children: ReactNode }) {
  // Set while rendering, not in an effect: children's effects run before the
  // parent's, and they read the workspace as soon as they mount.
  setWorkspaceOwner(user.id);

  useEffect(() => {
    // Reload if another tab switches accounts, or if the browser restores this
    // page from its back/forward cache. The server then decides what to show.
    const onStorage = (event: StorageEvent) => {
      if (event.key === AUTH_CHANGE_KEY) window.location.reload();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return <UserContext value={user}>{children}</UserContext>;
}

export function useUser(): SessionUser {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser must be used inside the dashboard.");
  return user;
}
