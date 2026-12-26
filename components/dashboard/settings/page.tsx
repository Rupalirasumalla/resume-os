
"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  ShieldCheck,
  FileText,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import {
  readWorkspace,
  subscribeWorkspace,
  updateWorkspace,
  clearWorkspace,
  type WorkspaceSettings,
} from "@/lib/workspace";

export default function SettingsPage() {
  const [settings, setSettings] = useState<WorkspaceSettings>({
    defaultResumeFormat: "pdf",
    confirmBeforeDelete: true,
  });

  const [notice, setNotice] = useState("");

  useEffect(() => {
    const refresh = () => setSettings(readWorkspace().settings);
    refresh();
    return subscribeWorkspace(refresh);
  }, []);

  function updateConfirmation(value: boolean) {
    updateWorkspace((current) => ({
      ...current,
      settings: {
        ...current.settings,
        confirmBeforeDelete: value,
      },
    }));

    setNotice("Your settings have been saved.");
  }

  function handleClearWorkspace() {
    const confirmed = window.confirm(
      "This will permanently clear your master resume, job analyses, tailored resume history, and activity records from this browser. This cannot be undone. Continue?"
    );

    if (!confirmed) return;

    clearWorkspace();
    setNotice("Your workspace data has been cleared.");
  }

  return (
    <main className="min-h-screen bg-[#F5EFE4] md:flex">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Topbar />

        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8 lg:p-10">
          <section>
            <p className="text-xs font-semibold tracking-[0.25em] text-[#8A6B52]">
              WORKSPACE PREFERENCES
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[#481923] sm:text-4xl">
              Settings
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#796B60]">
              Manage how your Resume OS workspace behaves and how your data is
              handled in this browser.
            </p>
          </section>

          {notice && (
            <div className="flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              <CheckCircle2 size={18} />
              {notice}
            </div>
          )}

          <section className="rounded-3xl border border-[#E5E4E2] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#E6E0F0] text-[#481923]">
                <SlidersHorizontal size={21} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[#481923]">
                  General preferences
                </h2>
                <p className="text-sm text-[#89796D]">
                  Your everyday workspace settings.
                </p>
              </div>
            </div>

            <div className="mt-7 divide-y divide-[#EEE8E1]">
              <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <FileText className="mt-1 shrink-0 text-[#8A6B52]" size={19} />
                  <div>
                    <h3 className="font-medium text-[#481923]">
                      Default resume format
                    </h3>
                    <p className="mt-1 text-sm text-[#89796D]">
                      Your resume export format.
                    </p>
                  </div>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#F5EFE4] px-4 py-2 text-sm font-semibold text-[#6F4E37]">
                  <FileText size={15} />
                  PDF
                </span>
              </div>

              <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="mt-1 shrink-0 text-[#8A6B52]"
                    size={19}
                  />
                  <div>
                    <h3 className="font-medium text-[#481923]">
                      Confirm before deleting
                    </h3>
                    <p className="mt-1 max-w-lg text-sm leading-6 text-[#89796D]">
                      Ask for confirmation before removing saved resumes or
                      job analyses.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.confirmBeforeDelete}
                  onClick={() =>
                    updateConfirmation(!settings.confirmBeforeDelete)
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    settings.confirmBeforeDelete
                      ? "bg-[#481923]"
                      : "bg-[#C8BDB2]"
                  }`}
                >
                  <span
                    className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition ${
                      settings.confirmBeforeDelete
                        ? "left-6"
                        : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[#E5E4E2] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#E6E0F0] text-[#481923]">
                <ShieldCheck size={21} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[#481923]">
                  Privacy and storage
                </h2>
                <p className="text-sm text-[#89796D]">
                  Understand where your workspace information lives.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-[#FBF9F5] p-5">
              <h3 className="font-medium text-[#481923]">
                Browser-based workspace
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#796B60]">
                Your master resume's extracted text, saved job analyses,
                tailored resume records, and preferences are stored in this
                browser's local storage. They are not automatically synced
                across browsers or devices.
              </p>
              <p className="mt-3 text-sm leading-6 text-[#796B60]">
                When you use AI analysis or resume tailoring, the relevant
                resume text and job description are sent to the configured AI
                service to generate results.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
                <AlertTriangle size={21} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[#481923]">
                  Danger zone
                </h2>
                <p className="mt-1 text-sm text-[#89796D]">
                  Clear the data saved in this browser's Resume OS workspace.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-red-100 bg-red-50/50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-medium text-[#6E2929]">
                  Clear workspace data
                </h3>
                <p className="mt-1 max-w-xl text-sm leading-6 text-[#8B6561]">
                  This removes your master resume, saved job matches, resume
                  history, and activity records from this browser.
                </p>
              </div>

              <button
                onClick={handleClearWorkspace}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
              >
                <Trash2 size={16} />
                Clear workspace
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
