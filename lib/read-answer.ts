// Chooses the sentences for Read and Ask. Reminders are added here, in code,
// so the AI can never forget them.
import { detectLang, strings, type Strings } from "./i18n";
import type { AskReply, ReadReply } from "./schemas";

const UNCLEAR = /\[unclear\]/gi;

export type ReadAnswer = { text: string; hasText: boolean };

export function readAnswer(reply: ReadReply, t: Strings): ReadAnswer {
  const words = t.read;
  if (!reply.has_text || !reply.full_text.trim()) {
    const problem = reply.photo_problem;
    return { text: problem === "none" ? words.noText : t.photoProblems[problem], hasText: false };
  }
  if (reply.confidence === "low") return { text: words.unsure, hasText: false };

  const sentences = [`${reply.document_type.trim().replace(/[.۔]$/, "")}${t.cash.stop}`, reply.summary.trim()];
  if (reply.full_text.match(UNCLEAR)) sentences.push(words.someUnclear);
  if (reply.is_medicine) sentences.push(words.medicine);
  return { text: sentences.join(" "), hasText: true };
}

/** The full text as it should be shown and spoken, with "unclear" in the text's own language. */
export function fullText(reply: ReadReply): string {
  const word = strings[detectLang(reply.full_text.replace(UNCLEAR, ""))].read.unclearWord;
  return reply.full_text.replace(UNCLEAR, `(${word})`).trim();
}

export function askAnswer(reply: AskReply, isMedicine: boolean, t: Strings): string {
  const answer = reply.answer.trim();
  const text = reply.found_in_text && answer ? answer : t.read.notInText;
  return isMedicine ? `${text} ${t.read.medicine}` : text;
}
