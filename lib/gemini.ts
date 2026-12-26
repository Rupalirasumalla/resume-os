
import { GoogleGenAI } from "@google/genai";

type GeminiRequest = {
  apiKey: string;
  prompt: string;
  schema: object;
  temperature?: number;
  maxOutputTokens?: number;
};

const RETRYABLE_STATUSES = [408, 429, 500, 502, 503, 504, 529];

function getStatus(error: unknown): number | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
  ) {
    return error.status;
  }

  const message =
    error instanceof Error ? error.message : String(error);

  const match = message.match(/\b(400|401|403|404|408|429|500|502|503|504|529)\b/);

  return match ? Number(match[1]) : undefined;
}

function getMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export class GeminiGenerationError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "GeminiGenerationError";
    this.status = status;
  }
}

export async function generateJsonWithFallback({
  apiKey,
  prompt,
  schema,
  temperature = 0.2,
  maxOutputTokens = 8192,
}: GeminiRequest) {
  const primaryModel =
    process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";

  const fallbackModels = (
    process.env.GEMINI_FALLBACK_MODELS ||
    "gemini-3.5-flash-lite"
  )
    .split(",")
    .map((model) => model.trim())
    .filter(Boolean);

  const models = [
    ...new Set([primaryModel, ...fallbackModels]),
  ];

  const ai = new GoogleGenAI({ apiKey });
  const failures: string[] = [];
  let lastStatus: number | undefined;

  for (const model of models) {
    // Retry temporary failures twice for each model.
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(
          `[Resume OS] Trying ${model}, attempt ${attempt}`
        );

        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            temperature,
            maxOutputTokens,
            responseMimeType: "application/json",
            responseJsonSchema: schema as never,
          },
        });

        const outputText = response.text?.trim();

        if (!outputText) {
          throw new GeminiGenerationError(
            "Gemini returned an empty response."
          );
        }

        console.log(`[Resume OS] Successful model: ${model}`);

        return {
          outputText,
          model,
          usedFallback: model !== primaryModel,
        };
      } catch (error) {
        const status = getStatus(error);
        const message = getMessage(error);

        lastStatus = status;

        console.error(`[Resume OS] ${model} failed:`, {
          status,
          attempt,
          message,
        });

        failures.push(
          `${model}: ${status ? `HTTP ${status}` : "Request error"} - ${message.slice(0, 200)}`
        );

        // A missing model may be unavailable to this API project.
        // Skip it and try the next configured model.
        if (status === 404) {
          break;
        }

        // Do not hide authentication, permission, or invalid-request errors.
        if (status !== undefined && !RETRYABLE_STATUSES.includes(status)) {
          throw new GeminiGenerationError(
            `Gemini rejected the request: ${message}`,
            status
          );
        }

        // Retry only recognized temporary provider failures.
        if (
          status !== undefined &&
          RETRYABLE_STATUSES.includes(status) &&
          attempt < 2
        ) {
          await wait(1200 * attempt);
          continue;
        }

        // Do not repeatedly retry unknown errors.
        break;
      }
    }
  }

  throw new GeminiGenerationError(
    `All configured Gemini models failed. ${failures.join(" | ")}`,
    lastStatus
  );
}

export function parseGeminiJson<T>(outputText: string): T {
  if (!outputText || !outputText.trim()) {
    throw new Error("Gemini returned an empty response.");
  }

  let cleaned = outputText.trim();

  // Remove Markdown code fences if Gemini adds them.
  cleaned = cleaned
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  // First, try parsing the complete response.
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Continue and attempt to extract a JSON object.
  }

  // Find the first JSON object.
  const start = cleaned.indexOf("{");

  if (start === -1) {
    throw new Error(
      "Gemini did not return a JSON object. Check the model response."
    );
  }

  // Find the matching closing brace without being confused
  // by braces inside quoted strings.
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < cleaned.length; i++) {
    const char = cleaned[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }

      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === "{") {
      depth++;
    } else if (char === "}") {
      depth--;

      if (depth === 0) {
        const jsonText = cleaned.slice(start, i + 1);

        try {
          return JSON.parse(jsonText) as T;
        } catch {
          throw new Error(
            "Gemini returned malformed JSON. The response could not be parsed."
          );
        }
      }
    }
  }

  throw new Error(
    "Gemini returned incomplete JSON. The response may have been truncated."
  );
}
