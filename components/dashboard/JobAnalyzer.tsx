
"use client";

import { useEffect, useState } from "react";
import { addJobMatch, addResumeHistory, createId, recordDownload, readWorkspace } from "@/lib/workspace";

import {
  ArrowUpRight,
  BriefcaseBusiness,
  Sparkles,
  FileSearch,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BrainCircuit,
  Target,
  Lightbulb,
  ShieldCheck,
  FileText,
  WandSparkles,
  Eye,
  RefreshCw,
  Download,
} from "lucide-react";

// ==========================================
// SKILL DICTIONARY
// ==========================================

const SKILLS = [
  "React",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Python",
  "Java",
  "C++",
  "SQL",
  "Node.js",
  "AWS",
  "Azure",
  "Docker",
  "Kubernetes",
  "Machine Learning",
  "Deep Learning",
  "Generative AI",
  "Large Language Models",
  "Multimodal Modeling",
  "Reinforcement Learning",
  "Computer Vision",
  "Natural Language Processing",
  "Agentic AI",
  "AI Safety",
  "Core ML",
  "Swift",
  "iOS",
  "macOS",
  "Figma",
  "Photoshop",
  "Illustrator",
  "Premiere Pro",
  "Final Cut Pro",
  "Logic Pro",
  "Ableton Live",
  "Pro Tools",
  "Digital Audio Workstations",
  "Video Editing",
  "Image Editing",
  "Research",
  "Publications",
  "Patents",
  "Model Deployment",
  "Optimization",
  "Data Analysis",
  "Communication",
  "Leadership",
  "Project Management",
];

// ==========================================
// TYPES
// ==========================================

type AIAnalysis = {
  summary: string;
  strengths: string[];
  matchingSkills: string[];
  gapsOrUnclearSkills: string[];
  experienceAlignment: string;
  improvementSuggestions: string[];
  suggestedKeywords: string[];
  caution: string;
};

type ResumeContact = {
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
};

type ResumeSkill = {
  category: string;
  items: string[];
};

type ResumeExperience = {
  role: string;
  company: string;
  location: string;
  dates: string;
  bullets: string[];
};

type ResumeProject = {
  name: string;
  technologies: string[];
  dates: string;
  bullets: string[];
};

type ResumeEducation = {
  degree: string;
  institution: string;
  location: string;
  dates: string;
  details: string[];
};

type ResumeAdditionalSection = {
  title: string;
  items: string[];
};

type TailoredResume = {
  fullName: string;
  contact: ResumeContact;
  targetRole: string;
  professionalSummary: string;
  skills: ResumeSkill[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  education: ResumeEducation[];
  certifications: string[];
  additionalSections: ResumeAdditionalSection[];
  tailoringNotes: string[];
  keywordsUsed: string[];
  keywordsOmitted: string[];
  factsToVerify: string[];
};

type JobAnalyzerProps = {
  resumeText: string;
};

type ApiResponse = Record<string, unknown>;

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function containsSkill(text: string, skill: string) {
  const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const regex = new RegExp(
    `(^|[^a-z0-9])${escaped}($|[^a-z0-9])`,
    "i"
  );

  return regex.test(text);
}

async function readApiResponse(
  response: Response
): Promise<ApiResponse> {
  const text = await response.text();

  try {
    const data: unknown = JSON.parse(text);

    if (
      typeof data !== "object" ||
      data === null ||
      Array.isArray(data)
    ) {
      throw new Error("Invalid server response.");
    }

    return data as ApiResponse;
  } catch {
    throw new Error(
      `Unexpected server response (HTTP ${response.status}). Check your API route and terminal.`
    );
  }
}

// ==========================================
// REUSABLE RESULT LIST
// ==========================================

function ResultList({
  items,
  emptyMessage,
  color = "normal",
}: {
  items: string[];
  emptyMessage: string;
  color?: "normal" | "success" | "warning";
}) {
  const bulletColor =
    color === "success"
      ? "bg-green-600"
      : color === "warning"
        ? "bg-amber-600"
        : "bg-burgundy";

  const textColor =
    color === "success"
      ? "text-green-800"
      : color === "warning"
        ? "text-amber-900"
        : "text-espresso";

  return (
    <div className="mt-4">
      {items.length > 0 ? (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li
              key={`${index}-${item}`}
              className="flex items-start gap-3 text-sm leading-6"
            >
              <span
                className={`mt-2 h-2 w-2 shrink-0 rounded-full ${bulletColor}`}
              />
              <span className={textColor}>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs leading-6 text-mocha/65">
          {emptyMessage}
        </p>
      )}
    </div>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function JobAnalyzer({
  resumeText,
}: JobAnalyzerProps) {
  // Job description
  const [jobDescription, setJobDescription] = useState("");

  // Local keyword analysis
  const [keywords, setKeywords] = useState<string[]>([]);
  const [matchedSkills, setMatchedSkills] = useState<string[]>([]);
  const [missingSkills, setMissingSkills] = useState<string[]>([]);
  const [analyzed, setAnalyzed] = useState(false);
  const [error, setError] = useState("");

  // Gemini analysis
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [aiError, setAiError] = useState("");

  // Tailored resume
  const [tailoredResume, setTailoredResume] =
    useState<TailoredResume | null>(null);

  const [isTailoring, setIsTailoring] = useState(false);
  const [tailorError, setTailorError] = useState("");

  // PDF download
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState("");

  // Clear stale output if master resume changes
  useEffect(() => {
    setAiAnalysis(null);
    setTailoredResume(null);
    setAiError("");
    setTailorError("");
    setPdfError("");
  }, [resumeText]);

  // ==========================================
  // RESET RESULTS WHEN JD CHANGES
  // ==========================================

  function handleJobDescriptionChange(value: string) {
    setJobDescription(value);

    setAnalyzed(false);
    setKeywords([]);
    setMatchedSkills([]);
    setMissingSkills([]);

    setAiAnalysis(null);
    setAiError("");

    setTailoredResume(null);
    setTailorError("");
    setPdfError("");

    setError("");
  }

  // ==========================================
  // LOCAL KEYWORD ANALYSIS
  // ==========================================

  function analyzeJob() {
    setError("");
    setAnalyzed(false);

    if (!jobDescription.trim()) {
      setError("Please paste a job description first.");
      return;
    }

    const detectedSkills = SKILLS.filter((skill) =>
      containsSkill(jobDescription, skill)
    );

    setKeywords(detectedSkills);

    if (resumeText.trim()) {
      const found = detectedSkills.filter((skill) =>
        containsSkill(resumeText, skill)
      );

      const missing = detectedSkills.filter(
        (skill) => !found.includes(skill)
      );

      setMatchedSkills(found);
      setMissingSkills(missing);
    } else {
      setMatchedSkills([]);
      setMissingSkills([]);
    }

    setAnalyzed(true);
  }

  // ==========================================
  // GEMINI AI ANALYSIS
  // ==========================================

  async function runAiAnalysis() {
    setAiError("");
    setAiAnalysis(null);

    if (!resumeText.trim()) {
      setAiError("Please upload your resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      setAiError("Please enter a job description first.");
      return;
    }

    try {
      setIsAiAnalyzing(true);

      const response = await fetch("/api/resume/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeText,
          jobDescription,
        }),
      });

      const data = await readApiResponse(response);

      if (
        !response.ok ||
        data.success !== true ||
        !data.analysis
      ) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : "Unable to complete AI analysis."
        );
      }

      const analysis = data.analysis as AIAnalysis;
      setAiAnalysis(analysis);
      const saved = readWorkspace().jobMatches.find(item => item.jobDescription === jobDescription);
      addJobMatch({ id: saved?.id ?? createId(), jobTitle: "Target role", company: "Company not specified", jobDescription, analysis: analysis as unknown as Record<string, unknown>, matchPercentage: null, createdAt: new Date().toISOString() });

    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Something went wrong during Gemini analysis."
      );
    } finally {
      setIsAiAnalyzing(false);
    }
  }

  // ==========================================
  // GENERATE TAILORED RESUME
  // ==========================================

  async function generateTailoredResume() {
    setTailorError("");
    setPdfError("");
    setTailoredResume(null);

    if (!resumeText.trim()) {
      setTailorError("Please upload your master resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      setTailorError("Please enter a job description first.");
      return;
    }

    try {
      setIsTailoring(true);

      const response = await fetch("/api/resume/tailor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeText,
          jobDescription,
        }),
      });

      const data = await readApiResponse(response);

      if (
        !response.ok ||
        data.success !== true ||
        !data.tailoredResume
      ) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : "Unable to generate your tailored resume."
        );
      }

      const result = data.tailoredResume as TailoredResume;
      setTailoredResume(result);
      addResumeHistory({ id: createId(), jobTitle: result.targetRole || "Tailored role", company: "Company not specified", tailoredResume: result as unknown as Record<string, unknown>, createdAt: new Date().toISOString() });

      // Scroll to preview
      window.setTimeout(() => {
        document
          .getElementById("tailored-resume-preview")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 200);

    } catch (err) {
      setTailorError(
        err instanceof Error
          ? err.message
          : "Something went wrong while tailoring your resume."
      );
    } finally {
      setIsTailoring(false);
    }
  }

  // ==========================================
  // DOWNLOAD TAILORED PDF
  // ==========================================

  async function downloadTailoredPdf() {
    if (!tailoredResume) {
      setPdfError("Generate your tailored resume first.");
      return;
    }

    try {
      setIsDownloadingPdf(true);
      setPdfError("");

      const response = await fetch("/api/resume/pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tailoredResume,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();

        let message = "PDF generation failed.";

        try {
          const errorData: unknown = JSON.parse(errorText);

          if (
            typeof errorData === "object" &&
            errorData !== null &&
            "error" in errorData &&
            typeof errorData.error === "string"
          ) {
            message = errorData.error;
          }
        } catch {
          // Use fallback error.
        }

        throw new Error(message);
      }

      const blob = await response.blob();

      if (blob.size === 0) {
        throw new Error("The generated PDF is empty.");
      }

      const objectUrl = URL.createObjectURL(blob);

      const safeName = tailoredResume.fullName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = `${
        safeName || "resume"
      }-tailored-resume.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();
      recordDownload(link.download);

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1500);

    } catch (err) {
      setPdfError(
        err instanceof Error
          ? err.message
          : "Unable to download your PDF."
      );
    } finally {
      setIsDownloadingPdf(false);
    }
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <section
      id="job-analyzer"
      className="rounded-[1.8rem] border border-mocha/15 bg-[#FBF8F2] p-6 sm:p-8"
    >

      {/* HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-burgundy">
            Find your fit
          </p>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-espresso">
            Job description analyzer
          </h2>
        </div>

        <div className="rounded-2xl bg-lavender p-3 text-burgundy">
          <BriefcaseBusiness size={21} />
        </div>
      </div>

      <p className="mt-4 max-w-xl text-sm leading-7 text-mocha">
        Understand how your experience aligns with the requirements
        of your target opportunity.
      </p>

      {/* JOB DESCRIPTION INPUT */}
      <div className="mt-7">

        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-mocha">
          <FileSearch size={15} />
          Job description
        </div>

        <textarea
          value={jobDescription}
          onChange={(event) =>
            handleJobDescriptionChange(event.target.value)
          }
          placeholder="Paste the complete job description here..."
          className="min-h-[190px] w-full resize-y rounded-2xl border border-mocha/15 bg-cream p-5 text-sm leading-7 text-espresso outline-none transition placeholder:text-mocha/45 focus:border-burgundy/50 focus:ring-2 focus:ring-burgundy/5"
        />

        <div className="mt-2 flex justify-between text-[10px] text-mocha/60">
          <span>Include the complete job description.</span>
          <span>{jobDescription.length} characters</span>
        </div>
      </div>

      {/* KEYWORD SCAN BUTTON */}
      <button
        type="button"
        onClick={analyzeJob}
        disabled={!jobDescription.trim()}
        className="mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-burgundy px-6 py-4 text-sm font-semibold text-cream transition hover:bg-mocha disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Sparkles size={17} />
        Scan job keywords
        <ArrowUpRight size={16} />
      </button>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle size={15} />
          {error}
        </div>
      )}

      {/* LOCAL KEYWORD RESULTS */}
      {analyzed && (
        <div className="mt-7 rounded-2xl border border-burgundy/10 bg-cream p-5">

          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-burgundy">
                Preliminary scan
              </p>

              <h3 className="mt-2 text-lg font-semibold text-espresso">
                Detected job skills
              </h3>
            </div>

            <CheckCircle2 size={23} className="text-green-700" />
          </div>

          <p className="mt-3 text-sm text-mocha">
            {keywords.length} recognized skills and keywords detected.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {keywords.length > 0 ? (
              keywords.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-full border border-burgundy/15 bg-white px-3 py-2 text-xs font-medium text-burgundy"
                >
                  {keyword}
                </span>
              ))
            ) : (
              <p className="text-xs text-mocha">
                No keywords from the current dictionary were detected.
              </p>
            )}
          </div>

          {resumeText.trim() && (
            <div className="mt-6 space-y-5 border-t border-mocha/15 pt-5">

              <div>
                <h4 className="text-sm font-semibold text-espresso">
                  Skills found in your resume ({matchedSkills.length})
                </h4>

                <div className="mt-3 flex flex-wrap gap-2">
                  {matchedSkills.length > 0 ? (
                    matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-green-100 px-3 py-2 text-xs text-green-800"
                      >
                        ✓ {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-mocha">
                      No recognized matches found.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-espresso">
                  Skills not found in your resume ({missingSkills.length})
                </h4>

                <div className="mt-3 flex flex-wrap gap-2">
                  {missingSkills.length > 0 ? (
                    missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-red-100 px-3 py-2 text-xs text-red-800"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-green-700">
                      All recognized keywords were found.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <p className="mt-5 border-t border-mocha/15 pt-4 text-[10px] leading-5 text-mocha/70">
            Basic keyword comparison only. This does not evaluate
            experience quality or semantic relevance.
          </p>
        </div>
      )}

      {/* ===================================
          GEMINI AI INTELLIGENCE
      =================================== */}

      <div className="mt-8 rounded-2xl border border-burgundy/15 bg-lavender/35 p-5">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy text-cream">
            <BrainCircuit size={22} />
          </div>

          <div>
            <p className="text-sm font-semibold text-espresso">
              Gemini AI Intelligence
            </p>

            <p className="mt-1 text-[10px] text-mocha">
              Context-aware resume evaluation
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-6 text-mocha">
          Go beyond keyword matching. Understand your experience,
          identify genuine strengths, discover gaps, and get
          actionable resume recommendations.
        </p>

        <button
          type="button"
          onClick={runAiAnalysis}
          disabled={
            !resumeText.trim() ||
            !jobDescription.trim() ||
            isAiAnalyzing
          }
          className="mt-5 flex w-full items-center justify-center gap-3 rounded-full bg-burgundy px-5 py-4 text-sm font-semibold text-cream transition hover:bg-mocha disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isAiAnalyzing ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Gemini is analyzing...
            </>
          ) : (
            <>
              <Sparkles size={17} />
              Run AI resume analysis
              <ArrowUpRight size={16} />
            </>
          )}
        </button>

        {!resumeText.trim() && (
          <p className="mt-3 text-center text-[10px] text-mocha">
            Upload your master resume to activate AI analysis.
          </p>
        )}

        <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-mocha/75">
          <ShieldCheck size={14} className="mt-0.5 shrink-0" />
          Your resume text and job description are sent to Google
          Gemini for processing when you run AI analysis.
        </p>
      </div>

      {/* AI ERROR */}
      {aiError && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle size={18} className="shrink-0 text-red-600" />

          <p className="text-xs leading-6 text-red-700">
            {aiError}
          </p>
        </div>
      )}

      {/* ===================================
          GEMINI ANALYSIS RESULTS
      =================================== */}

      {aiAnalysis && (
        <div className="mt-7 space-y-6">

          <div className="rounded-2xl border border-burgundy/15 bg-cream p-5 sm:p-6">

            <div className="flex items-center gap-2 text-burgundy">
              <Sparkles size={18} />

              <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                Gemini analysis complete
              </p>
            </div>

            <h3 className="mt-4 text-xl font-semibold text-espresso">
              Your career fit assessment
            </h3>

            <p className="mt-4 text-sm leading-7 text-mocha">
              {aiAnalysis.summary}
            </p>
          </div>

          <div className="rounded-2xl border border-mocha/10 bg-white p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={19} className="text-green-700" />

              <h4 className="font-semibold text-espresso">
                Your strengths
              </h4>
            </div>

            <ResultList
              items={aiAnalysis.strengths}
              emptyMessage="No specific strengths were identified."
              color="success"
            />
          </div>

          <div className="rounded-2xl border border-mocha/10 bg-white p-5">
            <div className="flex items-center gap-2">
              <Target size={19} className="text-burgundy" />

              <h4 className="font-semibold text-espresso">
                Matching skills
              </h4>
            </div>

            <ResultList
              items={aiAnalysis.matchingSkills}
              emptyMessage="No clearly supported matching skills were identified."
              color="success"
            />
          </div>

          <div className="rounded-2xl border border-mocha/10 bg-white p-5">
            <div className="flex items-center gap-2">
              <AlertCircle size={19} className="text-amber-700" />

              <h4 className="font-semibold text-espresso">
                Gaps and unclear requirements
              </h4>
            </div>

            <ResultList
              items={aiAnalysis.gapsOrUnclearSkills}
              emptyMessage="No major undocumented requirements were identified."
              color="warning"
            />
          </div>

          <div className="rounded-2xl border border-mocha/10 bg-white p-5">
            <h4 className="font-semibold text-espresso">
              Experience alignment
            </h4>

            <p className="mt-3 text-sm leading-7 text-mocha">
              {aiAnalysis.experienceAlignment}
            </p>
          </div>

          <div className="rounded-2xl border border-mocha/10 bg-white p-5">
            <div className="flex items-center gap-2">
              <Lightbulb size={19} className="text-burgundy" />

              <h4 className="font-semibold text-espresso">
                Improvement suggestions
              </h4>
            </div>

            <ResultList
              items={aiAnalysis.improvementSuggestions}
              emptyMessage="No specific improvements were suggested."
            />
          </div>

          <div className="rounded-2xl border border-burgundy/10 bg-lavender/35 p-5">
            <h4 className="font-semibold text-espresso">
              Suggested keywords
            </h4>

            <p className="mt-2 text-xs leading-5 text-mocha">
              Include these only when they accurately reflect your
              actual skills and experience.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {aiAnalysis.suggestedKeywords.map((keyword, index) => (
                <span
                  key={`${index}-${keyword}`}
                  className="rounded-full border border-burgundy/15 bg-white px-3 py-2 text-xs font-medium text-burgundy"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-cream p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-mocha">
              <ShieldCheck size={15} />
              Important context
            </div>

            <p className="mt-2 text-xs leading-6 text-mocha">
              {aiAnalysis.caution}
            </p>
          </div>

        </div>
      )}

      {/* ===================================
          AI RESUME TAILOR
      =================================== */}

      <div className="mt-8 rounded-2xl border border-burgundy/20 bg-[#F0E9DE] p-5 sm:p-6">

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-burgundy text-cream">
            <WandSparkles size={23} />
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-burgundy">
              Your next step
            </p>

            <h3 className="mt-1 text-lg font-semibold text-espresso">
              AI Resume Tailor
            </h3>
          </div>
        </div>

        <p className="mt-4 text-sm leading-7 text-mocha">
          Let Gemini rewrite your resume specifically for this
          opportunity. It will prioritize relevant experience,
          improve professional wording, and organize your
          qualifications into an ATS-friendly structure.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            "Relevant experience",
            "Professional summary",
            "Job-specific skills",
            "Project highlights",
          ].map((item) => (
            <span
              key={item}
              className="rounded-full border border-burgundy/15 bg-white/70 px-3 py-2 text-[10px] text-burgundy"
            >
              {item}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={generateTailoredResume}
          disabled={
            !resumeText.trim() ||
            !jobDescription.trim() ||
            isTailoring
          }
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-burgundy px-5 py-4 text-sm font-semibold text-cream transition hover:bg-mocha disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isTailoring ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Tailoring your resume...
            </>
          ) : (
            <>
              <WandSparkles size={18} />
              Generate my tailored resume
              <ArrowUpRight size={16} />
            </>
          )}
        </button>

        {isTailoring && (
          <div className="mt-4 rounded-xl bg-white/70 p-4">
            <p className="text-xs font-medium text-burgundy">
              Gemini is working on your resume.
            </p>

            <p className="mt-2 text-[11px] leading-5 text-mocha">
              Analyzing your experience, restructuring content and
              preparing your job-specific resume.
            </p>

            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-silver">
              <div className="h-full w-2/3 animate-pulse rounded-full bg-burgundy" />
            </div>
          </div>
        )}

        {!resumeText.trim() && (
          <p className="mt-3 text-center text-[10px] text-mocha">
            Upload your master resume to activate resume tailoring.
          </p>
        )}

        <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-mocha/75">
          <ShieldCheck size={14} className="mt-0.5 shrink-0" />
          Your original resume is never modified. Review all AI
          suggestions before downloading.
        </p>
      </div>

      {/* TAILORING ERROR */}
      {tailorError && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle size={18} className="shrink-0 text-red-600" />

          <p className="text-xs leading-6 text-red-700">
            {tailorError}
          </p>
        </div>
      )}

      {/* ===================================
          TAILORED RESUME PREVIEW
      =================================== */}

      {tailoredResume && (
        <div
          id="tailored-resume-preview"
          className="mt-8 scroll-mt-8 space-y-5"
        >

          {/* PREVIEW HEADER */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <div className="flex items-center gap-2 text-green-700">
                <CheckCircle2 size={18} />

                <p className="text-[10px] font-semibold uppercase tracking-[0.18em]">
                  Tailoring complete
                </p>
              </div>

              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-espresso">
                Your new resume
              </h3>

              <p className="mt-1 text-xs text-mocha">
                Review your personalized, job-specific resume below.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setTailoredResume(null);
                setTailorError("");
                setPdfError("");
              }}
              className="inline-flex items-center gap-2 self-start rounded-full border border-mocha/20 px-4 py-2.5 text-xs font-medium text-mocha transition hover:bg-lavender"
            >
              <RefreshCw size={14} />
              Generate again
            </button>
          </div>

          {/* DOCUMENT PREVIEW */}
          <div className="overflow-hidden rounded-xl border border-[#D5D0C7] bg-white shadow-lg shadow-burgundy/5">

            {/* CONTACT HEADER */}
            <div className="border-b-2 border-burgundy px-6 py-8 sm:px-10">

              <h1 className="break-words text-3xl font-bold tracking-tight text-[#29211D]">
                {tailoredResume.fullName || "Your Name"}
              </h1>

              {tailoredResume.targetRole && (
                <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-burgundy">
                  {tailoredResume.targetRole}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#625B54]">
                {tailoredResume.contact.email && (
                  <span>{tailoredResume.contact.email}</span>
                )}

                {tailoredResume.contact.phone && (
                  <span>{tailoredResume.contact.phone}</span>
                )}

                {tailoredResume.contact.location && (
                  <span>{tailoredResume.contact.location}</span>
                )}

                {tailoredResume.contact.linkedin && (
                  <span>{tailoredResume.contact.linkedin}</span>
                )}

                {tailoredResume.contact.portfolio && (
                  <span>{tailoredResume.contact.portfolio}</span>
                )}
              </div>
            </div>

            <div className="space-y-7 px-6 py-7 sm:px-10 sm:py-9">

              {/* SUMMARY */}
              {tailoredResume.professionalSummary && (
                <div>
                  <h4 className="border-b border-burgundy/35 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
                    Professional Summary
                  </h4>

                  <p className="mt-3 whitespace-pre-line text-[12px] leading-7 text-[#39332E]">
                    {tailoredResume.professionalSummary}
                  </p>
                </div>
              )}

              {/* SKILLS */}
              {tailoredResume.skills.length > 0 && (
                <div>
                  <h4 className="border-b border-burgundy/35 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
                    Technical Skills
                  </h4>

                  <div className="mt-3 space-y-3">
                    {tailoredResume.skills.map((skill, index) => (
                      <div key={`${skill.category}-${index}`}>
                        <p className="text-[11px] font-bold text-[#39332E]">
                          {skill.category}
                        </p>

                        <p className="mt-1 text-[12px] leading-6 text-[#625B54]">
                          {skill.items.join(" · ")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* EXPERIENCE */}
              {tailoredResume.experience.length > 0 && (
                <div>
                  <h4 className="border-b border-burgundy/35 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
                    Professional Experience
                  </h4>

                  <div className="mt-4 space-y-5">
                    {tailoredResume.experience.map((item, index) => (
                      <div key={`${item.company}-${index}`}>
                        <div className="flex flex-col justify-between gap-1 sm:flex-row">
                          <div>
                            <p className="text-sm font-bold text-[#29211D]">
                              {item.role}
                            </p>

                            <p className="mt-1 text-[12px] font-semibold text-burgundy">
                              {item.company}
                              {item.location && ` · ${item.location}`}
                            </p>
                          </div>

                          {item.dates && (
                            <p className="text-[10px] text-[#77716B]">
                              {item.dates}
                            </p>
                          )}
                        </div>

                        <ul className="mt-3 space-y-2 pl-4">
                          {item.bullets.map((bullet, bulletIndex) => (
                            <li
                              key={bulletIndex}
                              className="list-disc text-[11px] leading-6 text-[#625B54]"
                            >
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PROJECTS */}
              {tailoredResume.projects.length > 0 && (
                <div>
                  <h4 className="border-b border-burgundy/35 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
                    Projects
                  </h4>

                  <div className="mt-4 space-y-5">
                    {tailoredResume.projects.map((project, index) => (
                      <div key={`${project.name}-${index}`}>
                        <div className="flex flex-col justify-between gap-1 sm:flex-row">
                          <p className="text-sm font-bold text-[#29211D]">
                            {project.name}
                          </p>

                          {project.dates && (
                            <p className="text-[10px] text-[#77716B]">
                              {project.dates}
                            </p>
                          )}
                        </div>

                        {project.technologies.length > 0 && (
                          <p className="mt-1 text-[10px] text-burgundy">
                            {project.technologies.join(" · ")}
                          </p>
                        )}

                        <ul className="mt-2 space-y-2 pl-4">
                          {project.bullets.map((bullet, bulletIndex) => (
                            <li
                              key={bulletIndex}
                              className="list-disc text-[11px] leading-6 text-[#625B54]"
                            >
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* EDUCATION */}
              {tailoredResume.education.length > 0 && (
                <div>
                  <h4 className="border-b border-burgundy/35 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
                    Education
                  </h4>

                  <div className="mt-4 space-y-4">
                    {tailoredResume.education.map((item, index) => (
                      <div key={`${item.institution}-${index}`}>
                        <p className="text-sm font-bold text-[#29211D]">
                          {item.degree}
                        </p>

                        <div className="mt-1 flex flex-col justify-between gap-1 sm:flex-row">
                          <p className="text-[12px] text-burgundy">
                            {item.institution}
                            {item.location && ` · ${item.location}`}
                          </p>

                          {item.dates && (
                            <p className="text-[10px] text-[#77716B]">
                              {item.dates}
                            </p>
                          )}
                        </div>

                        {item.details.length > 0 && (
                          <ul className="mt-2 space-y-1 pl-4">
                            {item.details.map((detail, detailIndex) => (
                              <li
                                key={detailIndex}
                                className="list-disc text-[11px] leading-6 text-[#625B54]"
                              >
                                {detail}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CERTIFICATIONS */}
              {tailoredResume.certifications.length > 0 && (
                <div>
                  <h4 className="border-b border-burgundy/35 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
                    Certifications
                  </h4>

                  <ul className="mt-3 space-y-2 pl-4">
                    {tailoredResume.certifications.map((item, index) => (
                      <li
                        key={index}
                        className="list-disc text-[11px] leading-6 text-[#625B54]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* ADDITIONAL SECTIONS */}
              {tailoredResume.additionalSections.map((section, index) => (
                <div key={`${section.title}-${index}`}>
                  <h4 className="border-b border-burgundy/35 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
                    {section.title}
                  </h4>

                  <ul className="mt-3 space-y-2 pl-4">
                    {section.items.map((item, itemIndex) => (
                      <li
                        key={itemIndex}
                        className="list-disc text-[11px] leading-6 text-[#625B54]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

            </div>
          </div>

          {/* TAILORING NOTES */}
          <div className="rounded-2xl border border-mocha/15 bg-lavender/40 p-5">

            <div className="flex items-center gap-2">
              <Eye size={18} className="text-burgundy" />

              <h4 className="font-semibold text-espresso">
                What Resume OS changed
              </h4>
            </div>

            <ResultList
              items={tailoredResume.tailoringNotes}
              emptyMessage="No tailoring notes were returned."
            />
          </div>

          {/* KEYWORD COMPARISON */}
          <div className="grid gap-4 sm:grid-cols-2">

            <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
              <h4 className="text-sm font-semibold text-green-900">
                Relevant keywords used
              </h4>

              <div className="mt-3 flex flex-wrap gap-2">
                {tailoredResume.keywordsUsed.length > 0 ? (
                  tailoredResume.keywordsUsed.map((keyword, index) => (
                    <span
                      key={index}
                      className="rounded-full bg-white px-3 py-2 text-[10px] text-green-800"
                    >
                      {keyword}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-green-800">
                    No additional keywords were returned.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h4 className="text-sm font-semibold text-amber-900">
                Requirements not added
              </h4>

              <p className="mt-1 text-[10px] leading-5 text-amber-900/70">
                These were not supported by your original resume.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {tailoredResume.keywordsOmitted.length > 0 ? (
                  tailoredResume.keywordsOmitted.map((keyword, index) => (
                    <span
                      key={index}
                      className="rounded-full bg-white px-3 py-2 text-[10px] text-amber-900"
                    >
                      {keyword}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-amber-900">
                    No omitted keywords were returned.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* FACTS TO VERIFY */}
          {tailoredResume.factsToVerify.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">

              <div className="flex items-center gap-2 text-amber-900">
                <AlertCircle size={18} />

                <h4 className="font-semibold">
                  Please verify these details
                </h4>
              </div>

              <ResultList
                items={tailoredResume.factsToVerify}
                emptyMessage="No facts need verification."
                color="warning"
              />
            </div>
          )}

          {/* ===================================
              PDF DOWNLOAD
          =================================== */}

          <div className="rounded-2xl border border-burgundy/15 bg-burgundy p-5 text-cream sm:p-6">

            <div className="flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream/10">
                <FileText size={24} />
              </div>

              <div>
                <h4 className="font-semibold">
                  Your tailored resume is ready!
                </h4>

                <p className="mt-1 text-xs leading-5 text-cream/70">
                  Download your professionally structured resume as a PDF.
                </p>
              </div>

            </div>

            <button
              type="button"
              onClick={downloadTailoredPdf}
              disabled={isDownloadingPdf}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-cream px-6 py-4 text-sm font-semibold text-burgundy transition hover:bg-lavender disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDownloadingPdf ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Preparing your PDF...
                </>
              ) : (
                <>
                  <Download size={18} />
                  Download tailored resume PDF
                </>
              )}
            </button>

            {pdfError && (
              <div className="mt-4 rounded-xl bg-red-100 p-3 text-xs leading-5 text-red-800">
                {pdfError}
              </div>
            )}

            <p className="mt-4 text-center text-[10px] leading-5 text-cream/65">
              Review your personal details and all AI-generated changes
              before submitting your application.
            </p>

          </div>

        </div>
      )}

    </section>
  );
}
