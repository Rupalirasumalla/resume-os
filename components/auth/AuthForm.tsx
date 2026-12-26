"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent, type InputHTMLAttributes } from "react";
import { AlertCircle, Eye, EyeOff, FileText, Loader2 } from "lucide-react";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";
import { announceAuthChange } from "./authEvents";

const COPY = {
  login: {
    title: "Log in",
    intro: "Pick up where you left off.",
    submit: "Log in",
    pending: "Logging in…",
    otherPrompt: "New to Resume OS?",
    otherLink: "Create an account",
    otherHref: "/signup",
  },
  signup: {
    title: "Create your account",
    intro: "Your own resume workspace, ready as soon as you sign up.",
    submit: "Create account",
    pending: "Creating your account…",
    otherPrompt: "Already have an account?",
    otherLink: "Log in",
    otherHref: "/login",
  },
};

const subscribe = () => () => {};

function Field({ label, id, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-mocha">
        {label}
      </label>
      <input
        id={id}
        required
        className="w-full rounded-xl border border-mocha/25 bg-[#FBF8F2] px-4 py-3 text-base text-espresso outline-none focus:border-burgundy focus:ring-2 focus:ring-burgundy/20"
        {...props}
      />
    </div>
  );
}

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const copy = COPY[mode];
  const isSignup = mode === "signup";

  // The button stays disabled until the page is interactive.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { confirmPassword, ...fields } = Object.fromEntries(new FormData(event.currentTarget));

    if (isSignup && fields.password !== confirmPassword) {
      setError("The two passwords don’t match.");
      return;
    }

    setError("");
    setPending(true);

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? "Something went wrong. Please try again.");
        setPending(false);
        return;
      }

      announceAuthChange();
      // A full page load, so nothing from a previous account stays in memory.
      window.location.replace("/dashboard");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setPending(false);
    }
  }

  const passwordType = showPassword ? "text" : "password";

  return (
    <main className="min-h-screen bg-cream text-espresso lg:grid lg:grid-cols-[5fr_6fr]">
      <aside className="hidden flex-col justify-between bg-burgundy p-14 text-cream lg:flex">
        <Link href="/" className="text-xl font-semibold tracking-tight">
          resumeOS.
        </Link>
        <p className="font-serif text-6xl italic leading-tight text-[#D5B8A4]">
          Your next opportunity starts here.
        </p>
        <p className="max-w-sm text-sm leading-7 text-cream/75">
          One master resume, tailored to every role you apply for.
        </p>
      </aside>

      <div className="flex min-h-screen flex-col px-6 py-8 sm:px-10">
        <Link href="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight lg:hidden">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-burgundy text-cream">
            <FileText size={19} />
          </span>
          resumeOS.
        </Link>

        <div className="m-auto w-full max-w-sm py-10">
          <h1 className="text-4xl font-medium tracking-tight text-burgundy">{copy.title}</h1>
          <p className="mt-3 text-sm leading-6 text-mocha">{copy.intro}</p>

          <form method="post" onSubmit={handleSubmit} className="mt-8 space-y-5">
            {isSignup && (
              <Field label="Name" id={`${mode}-name`} name="name" autoComplete="name" maxLength={60} />
            )}

            <Field label="Email" id={`${mode}-email`} name="email" type="email" autoComplete="email" maxLength={254} />

            <Field
              label="Password"
              id={`${mode}-password`}
              name="password"
              type={passwordType}
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={isSignup ? MIN_PASSWORD_LENGTH : undefined}
              maxLength={MAX_PASSWORD_LENGTH}
              placeholder={isSignup ? `At least ${MIN_PASSWORD_LENGTH} characters` : undefined}
            />

            {isSignup && (
              <Field
                label="Confirm password"
                id={`${mode}-confirm`}
                name="confirmPassword"
                type={passwordType}
                autoComplete="new-password"
                maxLength={MAX_PASSWORD_LENGTH}
              />
            )}

            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="flex items-center gap-2 text-sm text-mocha hover:text-burgundy"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              {showPassword ? "Hide password" : "Show password"}
            </button>

            {error && (
              <p role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!ready || pending}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-4 text-sm font-semibold text-cream transition hover:bg-mocha disabled:cursor-wait disabled:opacity-60"
            >
              {pending && <Loader2 size={17} className="animate-spin" />}
              {pending ? copy.pending : copy.submit}
            </button>
          </form>

          <p className="mt-6 text-sm text-mocha">
            {copy.otherPrompt}{" "}
            <Link href={copy.otherHref} className="font-semibold text-burgundy underline underline-offset-4">
              {copy.otherLink}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
