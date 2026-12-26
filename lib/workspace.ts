
export type MasterResume = {
  fileName: string;
  fileSize: number;
  fileType: string;
  pageCount: number | null;
  characterCount: number;
  isTruncated: boolean;
  extractedText: string;
  uploadedAt: string;
};

export type JobMatch = {
  id: string;
  jobTitle: string;
  company: string;
  jobDescription: string;
  analysis: Record<string, unknown>;
  matchPercentage: number | null;
  createdAt: string;
};

export type ResumeHistoryItem = {
  id: string;
  jobTitle: string;
  company: string;
  tailoredResume: Record<string, unknown>;
  createdAt: string;
};

export type ActivityItem = {
  id: string;
  type: "upload" | "analysis" | "tailoring" | "download" | "delete";
  title: string;
  description: string;
  createdAt: string;
};

export type WorkspaceSettings = {
  defaultResumeFormat: "pdf";
  confirmBeforeDelete: boolean;
};

export type WorkspaceData = {
  masterResume: MasterResume | null;
  jobMatches: JobMatch[];
  resumeHistory: ResumeHistoryItem[];
  activities: ActivityItem[];
  settings: WorkspaceSettings;
};

const STORAGE_KEY_PREFIX = "resume-os-workspace-v1";

// Each account gets its own saved workspace. The dashboard sets the owner.
let ownerId: string | null = null;

export function setWorkspaceOwner(userId: string): void {
  if (typeof window !== "undefined") ownerId = userId;
}

function storageKey(): string {
  if (!ownerId) throw new Error("No signed-in user for this workspace.");
  return `${STORAGE_KEY_PREFIX}:${ownerId}`;
}

const DEFAULT_WORKSPACE: WorkspaceData = {
  masterResume: null,
  jobMatches: [],
  resumeHistory: [],
  activities: [],
  settings: {
    defaultResumeFormat: "pdf",
    confirmBeforeDelete: true,
  },
};

const CHANGE_EVENT = "resume-os-workspace-changed";

export function createId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function readWorkspace(): WorkspaceData {
  if (typeof window === "undefined") {
    return DEFAULT_WORKSPACE;
  }

  try {
    const stored = localStorage.getItem(storageKey());

    if (!stored) {
      return DEFAULT_WORKSPACE;
    }

    const parsed = JSON.parse(stored) as Partial<WorkspaceData>;

    return {
      ...DEFAULT_WORKSPACE,
      ...parsed,
      settings: {
        ...DEFAULT_WORKSPACE.settings,
        ...parsed.settings,
      },
    };
  } catch {
    return DEFAULT_WORKSPACE;
  }
}

export function updateWorkspace(
  updater: (current: WorkspaceData) => WorkspaceData
): WorkspaceData {
  const current = readWorkspace();
  const updated = updater(current);

  localStorage.setItem(storageKey(), JSON.stringify(updated));

  window.dispatchEvent(new Event(CHANGE_EVENT));

  return updated;
}

export function saveMasterResume(resume: MasterResume): void {
  updateWorkspace((current) => ({
    ...current,
    masterResume: resume,
    activities: [
      {
        id: createId(),
        type: "upload" as const,
        title: "Master resume uploaded",
        description: `${resume.fileName} was successfully processed.`,
        createdAt: new Date().toISOString(),
      },
      ...current.activities,
    ].slice(0, 100),
  }));
}

export function addJobMatch(job: JobMatch): void {
  updateWorkspace((current) => ({
    ...current,
    jobMatches: [
      job,
      ...current.jobMatches.filter((item) => item.id !== job.id),
    ],
    activities: [
      {
        id: createId(),
        type: "analysis" as const,
        title: "Job description analyzed",
        description: job.jobTitle,
        createdAt: new Date().toISOString(),
      },
      ...current.activities,
    ].slice(0, 100),
  }));
}

export function addResumeHistory(item: ResumeHistoryItem): void {
  updateWorkspace((current) => ({
    ...current,
    resumeHistory: [item, ...current.resumeHistory],
    activities: [
      {
        id: createId(),
        type: "tailoring" as const,
        title: "Resume tailored successfully",
        description: item.jobTitle,
        createdAt: new Date().toISOString(),
      },
      ...current.activities,
    ].slice(0, 100),
  }));
}

export function recordDownload(fileName: string): void {
  updateWorkspace((current) => ({
    ...current,
    activities: [
      {
        id: createId(),
        type: "download" as const,
        title: "Resume PDF downloaded",
        description: fileName,
        createdAt: new Date().toISOString(),
      },
      ...current.activities,
    ].slice(0, 100),
  }));
}

export function clearWorkspace(): void {
  localStorage.removeItem(storageKey());
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeWorkspace(callback: () => void): () => void {
  const handleChange = () => callback();

  window.addEventListener(CHANGE_EVENT, handleChange);
  window.addEventListener("storage", handleChange);

  return () => {
    window.removeEventListener(CHANGE_EVENT, handleChange);
    window.removeEventListener("storage", handleChange);
  };
}
