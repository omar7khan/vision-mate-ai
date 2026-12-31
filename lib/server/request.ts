// Shared code for the API routes: rate limiting, checking input, and errors.
import "server-only";
import { AppError, type ErrorCode } from "../errors";
import type { Lang } from "../i18n";
import { allowRequest } from "./rate-limit";
import { photoType } from "./photo-type";

const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // Vercel refuses requests above 4.5 MB

const HTTP_STATUS: Record<ErrorCode, number> = {
  offline: 503,
  timeout: 504,
  busy: 503,
  quota: 429,
  too_many: 429,
  invalid_reply: 502,
  bad_photo: 400,
  bad_input: 400,
  server: 500,
};

/** Runs a route safely: applies the rate limit and turns errors into short codes. */
export async function handle(
  request: Request,
  route: string,
  limitPerMinute: number,
  work: () => Promise<Response>,
): Promise<Response> {
  try {
    const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    if (!allowRequest(`${route}:${visitor}`, limitPerMinute)) throw new AppError("too_many");
    return await work();
  } catch (error) {
    const code = error instanceof AppError ? error.code : "server";
    if (!(error instanceof AppError)) console.error(`Unexpected error in ${route}`, error);
    return Response.json({ error: code }, { status: HTTP_STATUS[code] });
  }
}

/** Sends the AI's checked reply. The header shows which model answered, for our tests. */
export function aiResponse({ reply, model }: { reply: unknown; model: string }): Response {
  return Response.json(reply, { headers: { "X-AI-Model": model, "Cache-Control": "no-store" } });
}

export async function readForm(request: Request): Promise<FormData> {
  try {
    return await request.formData();
  } catch {
    throw new AppError("bad_input");
  }
}

export function readLang(form: FormData): Lang {
  return form.get("lang") === "ur" ? "ur" : "en";
}

export function readText(form: FormData, name: string, maxLength: number): string {
  const value = form.get(name);
  const text = typeof value === "string" ? value.trim() : "";
  if (!text || text.length > maxLength) throw new AppError("bad_input");
  return text;
}

/** Checks the photo's size and real type. The photo stays in memory and is never saved. */
export async function readPhoto(form: FormData) {
  const file = form.get("photo");
  if (!(file instanceof Blob) || file.size === 0 || file.size > MAX_PHOTO_BYTES) {
    throw new AppError("bad_photo");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const mimeType = photoType(bytes);
  if (!mimeType) throw new AppError("bad_photo");
  return { data: bytes.toString("base64"), mimeType };
}
