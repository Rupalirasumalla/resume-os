
"use client";

import { useState } from "react";
import { Bell, LogOut, Search } from "lucide-react";
import { announceAuthChange } from "@/components/auth/authEvents";
import { useUser } from "@/components/auth/UserProvider";

export default function Topbar() {
  const user = useUser();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);

  async function logOut() {
    setLoggingOut(true);
    setLogoutFailed(false);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!response.ok) throw new Error();

      announceAuthChange();
      window.location.replace("/login");
    } catch {
      setLoggingOut(false);
      setLogoutFailed(true);
    }
  }

  return (
    <header className="flex min-h-[76px] items-center justify-between border-b border-mocha/15 bg-cream px-5 sm:px-8 lg:px-10">

      {/* PAGE TITLE */}
      <div>
        <p className="text-xs text-mocha/65">
          Your personal workspace
        </p>
        <p className="mt-1 text-sm font-semibold tracking-wide text-espresso">
          Dashboard
        </p>
      </div>

      {/* RIGHT ACTIONS */}
      <div className="flex items-center gap-3">

        <div
          title="Search coming soon"
          className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full border border-mocha/15 text-mocha transition hover:bg-lavender"
        >
          <Search size={17} />
        </div>

        <div
          title="Notifications coming soon"
          className="relative hidden sm:flex h-10 w-10 items-center justify-center rounded-full border border-mocha/15 text-mocha transition hover:bg-lavender"
        >
          <Bell size={17} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-burgundy" />
        </div>

        {/* PROFILE */}
        <div
          title={user.email}
          className="ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-burgundy text-sm font-semibold text-cream shadow-sm"
        >
          {Array.from(user.name)[0].toUpperCase()}
        </div>
        <div className="hidden max-w-44 lg:block">
          <p className="truncate text-sm font-semibold text-espresso">{user.name}</p>
          <p className="truncate text-xs text-mocha">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={logOut}
          disabled={loggingOut}
          className="flex h-10 items-center gap-2 rounded-full border border-mocha/20 px-4 text-xs font-medium text-mocha transition hover:bg-lavender disabled:opacity-50"
        >
          <LogOut size={15} />
          {loggingOut ? "Logging out…" : logoutFailed ? "Try again" : "Log out"}
        </button>

      </div>
    </header>
  );
}
