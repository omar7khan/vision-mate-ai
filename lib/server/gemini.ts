// The only file that talks to Google Gemini. It runs on the server, so the
// API key never reaches the browser.
import "server-only";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { AppError, type ErrorCode } from "../errors";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

// The free tier allows only 3 speech requests a minute for each model, so the
// second model is used when the first one has reached its limit or is slow.
const TTS_MODELS = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"];
const TTS_TIMEOUT_MS = 15_000;

// Used for the second attempt. Each model has its own free limit, and one can
// be busy while the other is not.
const BACKUP_MODEL = "gemini-3.1-flash-lite";

// Two attempts of 25 seconds fit inside the 60 second limit of each route.
const TIMEOUT_MS = 25_000;

export type Prompt = {
  /** The rules for the AI. Never contains text from the user. */
  system: string;
  /** The task for this request, including any text from the user. */
  user: string;
};

function createClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not set");
    throw new AppError("server");
  }
  // The speech models need the v1beta version of the API.
  return new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
}

/** Turns an error from Google into one of our own error codes. */
export function toErrorCode(error: unknown): ErrorCode {
  const { status, name } = (error ?? {}) as { status?: number; name?: string };
  if (status === 429) return "quota";
  if (status !== undefined && status >= 500) return "busy";
  if (/timeout|abort/i.test(name ?? "")) return "timeout";
  if (status === undefined) return "timeout"; // the connection was cut before an answer
  return "server";
}

/** Reads the AI's JSON reply. Returns null if it does not match the schema. */
export function parseReply<T>(text: string | undefined, schema: z.ZodType<T>): T | null {
  try {
    const result = schema.safeParse(JSON.parse(text ?? ""));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

/**
 * Sends a prompt, and a photo if there is one, and returns a checked reply.
 * If the first attempt fails, it tries once more with the backup model.
 */
export async function askGemini<T>(
  prompt: Prompt,
  schema: z.ZodType<T>,
  photo?: { data: string; mimeType: "image/jpeg" | "image/png" | "image/webp" },
): Promise<{ reply: T; model: string }> {
  const client = createClient();
  const models = [process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL, BACKUP_MODEL];
  let problem: ErrorCode = "server";

  for (const model of models) {
    try {
      const response = await client.interactions.create(
        {
          model,
          store: false, // Google must not keep a stored copy of this interaction
          system_instruction: prompt.system,
          input: [
            ...(photo
              ? [{ type: "image" as const, data: photo.data, mime_type: photo.mimeType }]
              : []),
            { type: "text" as const, text: prompt.user },
          ],
          generation_config: { thinking_level: "low" },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: z.toJSONSchema(schema),
          },
        },
        { timeout: TIMEOUT_MS, maxRetries: 0 },
      );
      const reply = parseReply(response.output_text, schema);
      if (reply) return { reply, model };
      problem = "invalid_reply";
    } catch (error) {
      problem = toErrorCode(error);
    }
    console.error(`Gemini call failed with ${model}: ${problem}`); // no user content in the log
    if (problem === "server") break; // our own mistake, so another try cannot help
  }
  throw new AppError(problem);
}

/** Turns text into spoken WAV audio. The model detects the language itself. */
export async function speakWithGemini(text: string): Promise<Buffer> {
  const client = createClient();
  let problem: ErrorCode = "server";

  for (const model of TTS_MODELS) {
    try {
      const reply = await client.interactions.create(
        {
          model,
          store: false,
          input: text,
          response_format: { type: "audio" },
          generation_config: { speech_config: [{ voice: "Kore" }] },
        },
        { timeout: TTS_TIMEOUT_MS, maxRetries: 0 },
      );
      if (reply.output_audio?.data) return Buffer.from(reply.output_audio.data, "base64");
      problem = "invalid_reply";
    } catch (error) {
      problem = toErrorCode(error);
    }
    console.error(`Gemini speech failed with ${model}: ${problem}`);
  }
  throw new AppError(problem);
}
