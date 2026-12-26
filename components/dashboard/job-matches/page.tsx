
"use client";

import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  Trash2,
  FileSearch,
  ChevronDown,
  Target,
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import {
  readWorkspace,
  subscribeWorkspace,
  updateWorkspace,
  createId,
  type JobMatch,
} from "@/lib/workspace";

function formatDate(date: string) {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined) return "Not provided";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(displayValue).join(", ");
  }
  return JSON.stringify(value, null, 2);
}

function readableLabel(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export default function JobMatchesPage() {
  const [matches, setMatches] = useState<JobMatch[]>([]);

  useEffect(() => {
    const refresh = () => setMatches(readWorkspace().jobMatches);
    refresh();
    return subscribeWorkspace(refresh);
  }, []);

  function removeMatch(id: string) {
    const settings = readWorkspace().settings;

    if (
      settings.confirmBeforeDelete &&
      !window.confirm("Remove this job analysis from your history?")
    ) {
      return;
    }

    const item = readWorkspace().jobMatches.find((match) => match.id === id);

    updateWorkspace((current) => ({
      ...current,
      jobMatches: current.jobMatches.filter((match) => match.id !== id),
      activities: [
        {
          id: createId(),
          type: "delete" as const,
          title: "Job analysis removed",
          description: item?.jobTitle || "Job analysis",
          createdAt: new Date().toISOString(),
        },
        ...current.activities,
      ].slice(0, 100),
    }));
  }

  return (
    <main className="min-h-screen bg-[#F5EFE4] md:flex">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Topbar />

        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8 lg:p-10">
          <section>
            <p className="text-xs font-semibold tracking-[0.25em] text-[#8A6B52]">
              OPPORTUNITY TRACKER
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[#481923] sm:text-4xl">
              Job Matches
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#796B60]">
              Review the job descriptions you've analyzed and revisit your
              saved AI insights.
            </p>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E5E4E2] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#89796D]">Saved analyses</p>
                <span className="rounded-xl bg-[#E6E0F0] p-2 text-[#481923]">
                  <BriefcaseBusiness size={19} />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold text-[#481923]">
                {matches.length}
              </p>
              <p className="mt-1 text-xs text-[#A09285]">
                Job descriptions analyzed
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E4E2] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#89796D]">Latest analysis</p>
                <span className="rounded-xl bg-[#F5EFE4] p-2 text-[#6F4E37]">
                  <CalendarDays size={19} />
                </span>
              </div>
              <p className="mt-3 text-lg font-semibold text-[#481923]">
                {matches.length
                  ? new Date(matches[0].createdAt).toLocaleDateString()
                  : "No analyses yet"}
              </p>
              <p className="mt-1 text-xs text-[#A09285]">
                Based on your saved workspace
              </p>
            </div>
          </section>

          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-[#481923]">
                  Your analyzed roles
                </h2>
                <p className="mt-1 text-sm text-[#89796D]">
                  Your previous job analysis results.
                </p>
              </div>
              <span className="rounded-full bg-[#E6E0F0] px-3 py-1.5 text-xs font-semibold text-[#481923]">
                {matches.length} saved
              </span>
            </div>

            {matches.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#D8C9BB] bg-white/70 px-5 py-14 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#E6E0F0] text-[#481923]">
                  <FileSearch size={29} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#481923]">
                  No job matches yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#89796D]">
                  Once you analyze a job description from your dashboard,
                  the saved analysis will appear here.
                </p>
                <a
                  href="/dashboard"
                  className="mt-6 inline-flex rounded-xl bg-[#481923] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#602633]"
                >
                  Go to dashboard
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                {matches.map((match) => {
                  const analysisEntries = Object.entries(match.analysis || {})
                    .filter(([, value]) => value !== null && value !== undefined)
                    .slice(0, 8);

                  return (
                    <article
                      key={match.id}
                      className="rounded-2xl border border-[#E5E4E2] bg-white p-5 shadow-sm sm:p-6"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE4] text-[#6F4E37]">
                          <Target size={22} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-semibold text-[#481923]">
                              {match.jobTitle}
                            </h3>
                            {match.matchPercentage !== null && (
                              <span className="rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#426B43]">
                                {match.matchPercentage}% match
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-sm text-[#89796D]">
                            {match.company}
                          </p>

                          <p className="mt-2 flex items-center gap-2 text-xs text-[#A09285]">
                            <CalendarDays size={13} />
                            {formatDate(match.createdAt)}
                          </p>
                        </div>

                        <button
                          onClick={() => removeMatch(match.id)}
                          aria-label="Delete job analysis"
                          className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#E5E4E2] px-3 py-2 text-xs font-medium text-[#985D58] transition hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>

                      {analysisEntries.length > 0 && (
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                          {analysisEntries.map(([key, value]) => (
                            <div
                              key={key}
                              className="rounded-xl bg-[#FBF9F5] p-4"
                            >
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A806C]">
                                {readableLabel(key)}
                              </p>
                              <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-[#66584E]">
                                {displayValue(value)}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <details className="mt-5 group">
                        <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-[#EAE4DD] px-4 py-3 text-sm font-medium text-[#6F4E37]">
                          View original job description
                          <ChevronDown
                            size={17}
                            className="transition group-open:rotate-180"
                          />
                        </summary>
                        <div className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl bg-[#FBF9F5] p-4 text-sm leading-6 text-[#75665B]">
                          {match.jobDescription}
                        </div>
                      </details>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
