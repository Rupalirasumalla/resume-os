
"use client";

import { useState, type ChangeEvent } from "react";

import {
  FileText,
  UploadCloud,
  Sparkles,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

type ParseResult = {
  success: boolean;
  message: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  pageCount: number | null;
  characterCount: number;
  isTruncated: boolean;
  extractedText: string;
};

type ResumeCardProps = {
  onResumeParsed: (text: string) => void;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ResumeCard({
  onResumeParsed,
}: ResumeCardProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [resume, setResume] = useState<ParseResult | null>(null);

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    setError("");
    setResume(null);
    onResumeParsed("");

    // Validate extension
    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx"].includes(extension ?? "")) {
      setError("Please upload a PDF or DOCX file.");
      input.value = "";
      return;
    }

    // Validate file size
    if (file.size === 0) {
      setError("The selected file is empty.");
      input.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Your resume must be smaller than 5 MB.");
      input.value = "";
      return;
    }

    try {
      setIsUploading(true);

      // Prepare file for backend
      const formData = new FormData();
      formData.append("file", file);

      // Connect to our Next.js API
      const response = await fetch("/api/resume/parse", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to process your resume."
        );
      }

      if (typeof data.extractedText !== "string") {
        throw new Error("The server returned invalid resume data.");
      }

      // Store parsed resume
      const parsedData = data as ParseResult;

      setResume(parsedData);

      // Share extracted text with the dashboard
      onResumeParsed(parsedData.extractedText);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while uploading."
      );
    } finally {
      setIsUploading(false);
      input.value = "";
    }
  }

  // Remove uploaded resume
  function clearResume() {
    setResume(null);
    setError("");
    onResumeParsed("");
  }

  function formatFileSize(bytes: number) {
    return (bytes / 1024).toFixed(1) + " KB";
  }

  return (
    <section className="rounded-[1.8rem] border border-mocha/15 bg-[#FBF8F2] p-6 sm:p-8">

      {/* HEADER */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-burgundy">
            Your foundation
          </p>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-espresso">
            Master resume
          </h2>
        </div>

        <div className="rounded-2xl bg-lavender p-3 text-burgundy">
          <FileText size={21} />
        </div>
      </div>

      {/* EMPTY / UPLOADING STATE */}
      {!resume && (
        <div className="mt-7 rounded-2xl border border-dashed border-burgundy/25 bg-cream/70 px-5 py-9 text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-lavender text-burgundy">
            {isUploading ? (
              <Loader2 size={26} className="animate-spin" />
            ) : (
              <UploadCloud size={26} />
            )}
          </div>

          <h3 className="mt-5 text-base font-semibold text-espresso">
            {isUploading
              ? "Reading your resume..."
              : "Your career story starts here."}
          </h3>

          <p className="mx-auto mt-2 max-w-xs text-xs leading-6 text-mocha">
            {isUploading
              ? "We're extracting your resume content. Please don't close this page."
              : "Upload your existing resume to create your personal career profile."}
          </p>

          {!isUploading && (
            <label className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-xs font-semibold text-cream transition hover:bg-mocha">
              <UploadCloud size={15} />
              Choose your resume

              <input
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Choose PDF or DOCX resume"
              />
            </label>
          )}

          {isUploading && (
            <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-silver">
              <div className="h-full w-2/3 animate-pulse rounded-full bg-burgundy" />
            </div>
          )}

          <p className="mt-4 text-[10px] text-mocha/60">
            PDF or DOCX · Maximum 5 MB
          </p>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle size={18} className="shrink-0 text-red-600" />

          <p className="text-xs leading-5 text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* SUCCESS STATE */}
      {resume && (
        <div className="mt-7 rounded-2xl border border-green-200 bg-green-50/70 p-5">

          {/* FILE DETAILS */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-green-700">
                <FileText size={22} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-espresso">
                  {resume.fileName}
                </p>

                <p className="text-xs text-mocha">
                  {formatFileSize(resume.fileSize)}
                </p>
              </div>
            </div>

            <CheckCircle2
              size={22}
              className="shrink-0 text-green-700"
            />
          </div>

          {/* EXTRACTION STATISTICS */}
          <div className="mt-5 grid grid-cols-2 gap-3">

            <div className="rounded-xl bg-white p-3">
              <p className="text-[10px] text-mocha">
                Extracted characters
              </p>

              <p className="mt-1 text-lg font-semibold text-burgundy">
                {resume.characterCount.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl bg-white p-3">
              <p className="text-[10px] text-mocha">
                Pages
              </p>

              <p className="mt-1 text-lg font-semibold text-burgundy">
                {resume.pageCount ?? "DOCX"}
              </p>
            </div>

          </div>

          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-green-800">
            <ShieldCheck size={15} />
            Resume successfully processed
          </div>

          {resume.isTruncated && (
            <p className="mt-2 text-xs text-amber-800">
              Preview limited to the first 100,000 characters.
            </p>
          )}

          {/* EXTRACTED TEXT */}
          <details className="mt-5">
            <summary className="cursor-pointer text-xs font-semibold text-burgundy">
              View extracted resume text
            </summary>

            <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-white p-4 text-xs leading-6 text-espresso">
              {resume.extractedText}
            </pre>
          </details>

          {/* REMOVE RESUME */}
          <button
            type="button"
            onClick={clearResume}
            className="mt-5 flex items-center gap-2 text-xs font-medium text-burgundy transition hover:text-mocha"
          >
            <X size={14} />
            Remove resume
          </button>

        </div>
      )}

      {/* FOOTNOTE */}
      {!resume && (
        <div className="mt-6 flex items-center gap-2 border-t border-mocha/15 pt-5">
          <ShieldCheck size={15} className="text-mocha/60" />

          <span className="text-xs text-mocha">
            Files are processed without permanent storage.
          </span>
        </div>
      )}

      {resume && (
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-lavender/50 p-3">
          <Sparkles size={14} className="shrink-0 text-burgundy" />

          <p className="text-[10px] leading-5 text-mocha">
            Your resume is ready for job matching and AI tailoring.
          </p>
        </div>
      )}

    </section>
  );
}
