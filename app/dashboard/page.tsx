
"use client";

import { useCallback, useState } from "react";

import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

import WelcomeSection from "@/components/dashboard/WelcomeSection";
import JobAnalyzer from "@/components/dashboard/JobAnalyzer";
import ResumeCard from "@/components/dashboard/ResumeCard";
import ActivitySection from "@/components/dashboard/ActivitySection";

export default function DashboardPage() {
  // Stores extracted resume text for other dashboard components
  const [resumeText, setResumeText] = useState("");
  const handleResumeParsed = useCallback((text: string) => setResumeText(text), []);

  return (
    <main className="min-h-screen bg-cream md:flex">

      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN WORKSPACE */}
      <div className="min-w-0 flex-1">

        {/* TOPBAR */}
        <Topbar />

        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8 lg:p-10">

          {/* WELCOME */}
          <WelcomeSection />

          {/* RESUME + JOB ANALYZER */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

            {/* RESUME UPLOAD */}
            <ResumeCard
              onResumeParsed={handleResumeParsed}
            />

            {/* JOB ANALYZER */}
            <JobAnalyzer
              resumeText={resumeText}
            />

          </div>

          {/* ACTIVITY */}
          <ActivitySection />

          {/* FOOTER */}
          <footer className="flex flex-col justify-between gap-3 border-t border-mocha/15 py-6 text-xs text-mocha/65 sm:flex-row">
            <span>resumeOS. © 2026</span>
            <span>Built for your next chapter.</span>
          </footer>

        </div>
      </div>
    </main>
  );
}
