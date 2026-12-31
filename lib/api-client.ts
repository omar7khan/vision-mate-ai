// Sends requests from the browser to our own API routes, and turns every
// kind of failure into one of the error codes in lib/errors.ts.
import { AppError, isErrorCode } from "./errors";

const TIMEOUT_MS = 58_000; // a little longer than the server's own limit

export async function postForm<T>(url: string, fields: Record<string, string | Blob>): Promise<T> {
  if (!navigator.onLine) throw new AppError("offline");

  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.append(name, value);

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    throw new AppError(timedOut ? "timeout" : "offline");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) throw new AppError(isErrorCode(body?.error) ? body.error : "server");
  return body as T;
}
