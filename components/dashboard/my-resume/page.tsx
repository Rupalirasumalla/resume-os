
"use client";

import { useEffect, useRef, useState } from "react";
import {
  FileText,
  UploadCloud,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  Clock3,
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import {
  readWorkspace,
  subscribeWorkspace,
  saveMasterResume,
  updateWorkspace,
  createId,
  type MasterResume,
} from "@/lib/workspace";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

type ParseResult = {
  success: boolean;
  message?: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  pageCount: number | null;
  characterCount: number;
  isTruncated: boolean;
  extractedText: string;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function MyResumePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [resume, setResume] = useState<MasterResume | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const refresh = () => setResume(readWorkspace().masterResume);
    refresh();
    return subscribeWorkspace(refresh);
  }, []);

  async function handleUpload(file?: File) {
    if (!file) return;

    setError("");
    setSuccess("");

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx"].includes(extension || "")) {
      setError("Please upload a PDF or DOCX file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Your file must be smaller than 5 MB.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/resume/parse", {
        method: "POST",
        body: formData,
      });

      const result = (await response.json()) as ParseResult;

      if (!response.ok || !result.success || !result.extractedText) {
        throw new Error(result.message || "Unable to process this resume.");
      }

      const masterResume: MasterResume = {
        fileName: result.fileName || file.name,
        fileSize: result.fileSize || file.size,
        fileType: result.fileType || extension || "unknown",
        pageCount: result.pageCount ?? null,
        characterCount:
          result.characterCount || result.extractedText.length,
        isTruncated: Boolean(result.isTruncated),
        extractedText: result.extractedText,
        uploadedAt: new Date().toISOString(),
      };

      saveMasterResume(masterResume);
      setResume(masterResume);
      setSuccess("Your master resume has been saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while uploading your resume."
      );
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleRemove() {
    const settings = readWorkspace().settings;

    if (
      settings.confirmBeforeDelete &&
      !window.confirm("Are you sure you want to remove your master resume?")
    ) {
      return;
    }

    updateWorkspace((current) => ({
      ...current,
      masterResume: null,
      activities: [
        {
          id: createId(),
          type: "delete" as const,
          title: "Master resume removed",
          description: current.masterResume?.fileName || "Master resume",
          createdAt: new Date().toISOString(),
        },
        ...current.activities,
      ].slice(0, 100),
    }));

    setSuccess("Your master resume has been removed.");
    setError("");
  }

  return (
    <main className="min-h-screen bg-[#F5EFE4] md:flex">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Topbar />

        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8 lg:p-10">
          <section>
            <p className="text-xs font-semibold tracking-[0.25em] text-[#8A6B52]">
              YOUR CAREER FOUNDATION
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[#481923] sm:text-4xl">
              My Resume
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#796B60]">
              Manage the master resume you use as the foundation for every
              tailored application.
            </p>
          </section>

          {error && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
              {success}
            </div>
          )}

          <section className="rounded-3xl border border-[#E5E4E2] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#9A806C]">
                  MASTER DOCUMENT
                </p>
                <h2 className="mt-2 text-xl font-semibold text-[#481923]">
                  Your resume library
                </h2>
              </div>

              {resume && (
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#EAF3E9] px-3 py-1.5 text-xs font-semibold text-[#426B43]">
                  <CheckCircle2 size={14} />
                  Resume saved
                </span>
              )}
            </div>

            {resume ? (
              <div className="mt-7 rounded-2xl border border-[#E5E4E2] bg-[#FBF9F5] p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#481923] text-white">
                    <FileCheck2 size={27} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-all font-semibold text-[#481923]">
                      {resume.fileName}
                    </h3>
                    <p className="mt-1 text-sm text-[#8A796B]">
                      {resume.fileType.toUpperCase()} ·{" "}
                      {formatBytes(resume.fileSize)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={loading}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#481923] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#602633] disabled:opacity-50"
                    >
                      <RefreshCw size={15} />
                      Replace
                    </button>

                    <button
                      onClick={handleRemove}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E4E2] px-4 py-2.5 text-sm font-medium text-[#8A514F] transition hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-white p-4">
                    <p className="text-xs text-[#948477]">File size</p>
                    <p className="mt-1 font-semibold text-[#481923]">
                      {formatBytes(resume.fileSize)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-4">
                    <p className="text-xs text-[#948477]">Pages</p>
                    <p className="mt-1 font-semibold text-[#481923]">
                      {resume.pageCount ?? "N/A"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-4">
                    <p className="text-xs text-[#948477]">Characters</p>
                    <p className="mt-1 font-semibold text-[#481923]">
                      {resume.characterCount.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-4">
                    <p className="text-xs text-[#948477]">Uploaded</p>
                    <p className="mt-1 text-sm font-semibold text-[#481923]">
                      {new Date(resume.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {resume.isTruncated && (
                  <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    Some resume text was truncated during extraction. Check
                    your document before using it for tailoring.
                  </p>
                )}

                <div className="mt-5 flex items-center gap-2 text-xs text-[#8A796B]">
                  <Clock3 size={14} />
                  Last uploaded {formatDate(resume.uploadedAt)}
                </div>
              </div>
            ) : (
              <div className="mt-7 rounded-2xl border-2 border-dashed border-[#D8C9BB] bg-[#FBF9F5] px-5 py-12 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#E6E0F0] text-[#481923]">
                  <UploadCloud size={30} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#481923]">
                  Upload your master resume
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#89796D]">
                  Add your existing resume to create a foundation for
                  personalized job applications.
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#481923] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#602633] disabled:opacity-50"
                >
                  <UploadCloud size={17} />
                  Upload resume
                </button>
                <p className="mt-4 text-xs text-[#A09285]">
                  PDF or DOCX · Maximum file size 5 MB
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(event) => handleUpload(event.target.files?.[0])}
            />

            {loading && (
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#F5EFE4] p-4 text-sm text-[#6F4E37]">
                <span className="size-4 animate-spin rounded-full border-2 border-[#C7B5A4] border-t-[#481923]" />
                Processing your resume...
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#E5E4E2] bg-[#E6E0F0]/60 p-5">
            <div className="flex items-start gap-3">
              <FileText className="mt-0.5 shrink-0 text-[#6F4E37]" size={20} />
              <div>
                <h3 className="font-semibold text-[#481923]">
                  Your document privacy
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#786B61]">
                  The original file is processed by the resume parser. The
                  extracted text and file details are saved in this browser's
                  local storage. Resume text is sent to the AI service when
                  you request analysis or tailoring.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
