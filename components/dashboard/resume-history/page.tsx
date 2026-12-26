
"use client";

import { useEffect, useState } from "react";
import {
  History,
  FileText,
  CalendarDays,
  Trash2,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import {
  readWorkspace,
  subscribeWorkspace,
  updateWorkspace,
  createId,
  type ResumeHistoryItem,
} from "@/lib/workspace";

function formatDate(date: string) {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function readableLabel(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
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

export default function ResumeHistoryPage() {
  const [history, setHistory] = useState<ResumeHistoryItem[]>([]);

  useEffect(() => {
    const refresh = () => setHistory(readWorkspace().resumeHistory);
    refresh();
    return subscribeWorkspace(refresh);
  }, []);

  function removeItem(id: string) {
    const settings = readWorkspace().settings;

    if (
      settings.confirmBeforeDelete &&
      !window.confirm("Are you sure you want to remove this tailored resume?")
    ) {
      return;
    }

    const item = readWorkspace().resumeHistory.find(
      (entry) => entry.id === id
    );

    updateWorkspace((current) => ({
      ...current,
      resumeHistory: current.resumeHistory.filter(
        (entry) => entry.id !== id
      ),
      activities: [
        {
          id: createId(),
          type: "delete" as const,
          title: "Tailored resume removed",
          description: item?.jobTitle || "Tailored resume",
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
              YOUR APPLICATION JOURNEY
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[#481923] sm:text-4xl">
              Resume History
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#796B60]">
              Revisit the resumes you've tailored for different opportunities.
              Every saved version stays organized here.
            </p>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E5E4E2] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#89796D]">Tailored resumes</p>
                <span className="rounded-xl bg-[#E6E0F0] p-2 text-[#481923]">
                  <FileText size={19} />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold text-[#481923]">
                {history.length}
              </p>
              <p className="mt-1 text-xs text-[#A09285]">
                Saved resume versions
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E4E2] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#89796D]">Most recent version</p>
                <span className="rounded-xl bg-[#F5EFE4] p-2 text-[#6F4E37]">
                  <History size={19} />
                </span>
              </div>
              <p className="mt-3 text-lg font-semibold text-[#481923]">
                {history.length
                  ? new Date(history[0].createdAt).toLocaleDateString()
                  : "Nothing saved yet"}
              </p>
              <p className="mt-1 text-xs text-[#A09285]">
                Latest tailoring activity
              </p>
            </div>
          </section>

          <section>
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-[#481923]">
                Your tailored versions
              </h2>
              <p className="mt-1 text-sm text-[#89796D]">
                Each card contains the tailored resume data saved by your AI
                workflow.
              </p>
            </div>

            {history.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#D8C9BB] bg-white/70 px-5 py-14 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#E6E0F0] text-[#481923]">
                  <Sparkles size={29} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#481923]">
                  Your resume story starts here
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#89796D]">
                  Tailor a resume using the Job Analyzer on your dashboard.
                  Your successful tailored versions will appear here.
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
                {history.map((item) => {
                  const entries = Object.entries(item.tailoredResume || {});

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-[#E5E4E2] bg-white p-5 shadow-sm sm:p-6"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE4] text-[#6F4E37]">
                          <FileText size={22} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-lg font-semibold text-[#481923]">
                            {item.jobTitle}
                          </h3>
                          <p className="mt-1 text-sm text-[#89796D]">
                            {item.company}
                          </p>
                          <p className="mt-2 flex items-center gap-2 text-xs text-[#A09285]">
                            <CalendarDays size={13} />
                            Created {formatDate(item.createdAt)}
                          </p>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label="Delete tailored resume"
                          className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#E5E4E2] px-3 py-2 text-xs font-medium text-[#985D58] transition hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>

                      {entries.length > 0 && (
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                          {entries.slice(0, 6).map(([key, value]) => (
                            <div
                              key={key}
                              className="rounded-xl bg-[#FBF9F5] p-4"
                            >
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A806C]">
                                {readableLabel(key)}
                              </p>
                              <p className="mt-2 line-clamp-5 whitespace-pre-wrap break-words text-sm leading-6 text-[#66584E]">
                                {displayValue(value)}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <details className="group mt-5">
                        <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-[#EAE4DD] px-4 py-3 text-sm font-medium text-[#6F4E37]">
                          View complete tailored resume data
                          <ChevronDown
                            size={17}
                            className="transition group-open:rotate-180"
                          />
                        </summary>
                        <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-[#29231F] p-4 text-xs leading-6 text-[#F5EFE4]">
                          {JSON.stringify(item.tailoredResume, null, 2)}
                        </pre>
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
