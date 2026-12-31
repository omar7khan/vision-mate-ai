// The only file that talks to Google Gemini. It runs on the server, so the
// API key never reaches the browser.
import "server-only";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { AppError, type ErrorCode } from "../errors";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_TTS_MODEL = "gemini-3.8-flash-lite-tts";

// Two attempts of 25 seconds fit inside the 60 second limit of each route.
const ATTEMPTS = 2;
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

/** Sends a prompt, and a photo if there is one, and returns a checked reply. */
export async function askGemini<T>(
  prompt: Prompt,
  schema: z.ZodType<T>,
  photo?: { data: string; mimeType: "image/jpeg" | "image/png" | "image/webp" },
): Promise<T> {
  const client = createClient();
  let problem: ErrorCode = "server";

  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const reply = await client.interactions.create(
        {
          model: process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL,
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
      const parsed = parseReply(reply.output_text, schema);
      if (parsed) return parsed;
      problem = "invalid_reply";
    } catch (error) {
      problem = toErrorCode(error);
      // Only a busy service is worth a second try. The message has no user content.
      console.error(`Gemini call failed: ${problem}`);
      if (problem !== "busy") break;
    }
  }
  throw new AppError(problem);
}

/** Turns text into spoken WAV audio. The model detects the language itself. */
export async function speakWithGemini(text: string): Promise<Buffer> {
  const client = createClient();
  try {
    const reply = await client.interactions.create(
      {
        model: process.env.GEMINI_TTS_MODEL?.trim() || DEFAULT_TTS_MODEL,
        store: false,
        input: text,
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice: "Kore" }] },
      },
      { timeout: TIMEOUT_MS, maxRetries: 0 },
    );
    if (!reply.output_audio?.data) throw new AppError("invalid_reply");
    return Buffer.from(reply.output_audio.data, "base64");
  } catch (error) {
    if (error instanceof AppError) throw error;
    const code = toErrorCode(error);
    console.error(`Gemini speech failed: ${code}`);
    throw new AppError(code);
  }
}
