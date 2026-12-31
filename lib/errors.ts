// Every problem the app can report to the user. Each code has a clear
// message in English and Urdu in lib/i18n.ts.
export const ERROR_CODES = [
  "offline", // no internet
  "timeout", // the AI took too long
  "busy", // Google's service is overloaded
  "quota", // the free daily or per-minute limit is reached
  "too_many", // this person sent too many requests in one minute
  "invalid_reply", // the AI reply did not match the expected format, twice
  "bad_photo", // the file is not a photo, or is too large
  "bad_input", // missing or too long text
  "server", // anything else
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export class AppError extends Error {
  constructor(public code: ErrorCode) {
    super(code);
    this.name = "AppError";
  }
}

export function isErrorCode(value: unknown): value is ErrorCode {
  return ERROR_CODES.includes(value as ErrorCode);
}
