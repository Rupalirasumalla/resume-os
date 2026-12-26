
"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import { useUser } from "@/components/auth/UserProvider";

export default function WelcomeSection() {
  const firstName = useUser().name.split(/\s+/)[0];

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-burgundy/10 bg-burgundy p-7 text-cream sm:p-10">

      {/* DECORATIVE ELEMENTS */}
      <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-lavender/10 blur-[90px]" />

      <div className="pointer-events-none absolute -bottom-32 right-20 h-64 w-64 rounded-full border border-cream/10" />

      <div className="relative max-w-2xl">

        {/* LABEL */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cream/20 bg-cream/10 px-4 py-2 text-[10px] tracking-[0.18em] text-[#E8D5C9]">
          <Sparkles size={13} />
          YOUR CAREER, REIMAGINED
        </div>

        <p className="mb-3 break-words text-base text-[#E8D5C9]">
          Welcome, {firstName}
        </p>

        {/* HEADING */}
        <h1 className="text-3xl font-medium leading-tight tracking-tight sm:text-5xl">
          Make every application
          <span className="block font-serif italic font-normal text-[#D5B8A4]">
            count.
          </span>
        </h1>

        {/* DESCRIPTION */}
        <p className="mt-5 max-w-lg text-sm leading-7 text-cream/75 sm:text-base">
          One master resume. Every opportunity tailored. Build a stronger
          application with clarity, confidence, and your real experience.
        </p>

        {/* ACTION */}
        <a
          href="#job-analyzer"
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-cream px-6 py-3.5 text-sm font-semibold text-burgundy transition duration-300 hover:bg-lavender hover:shadow-lg"
        >
          Analyze a job
          <ArrowUpRight size={17} />
        </a>

      </div>
    </section>
  );
}
