import { detectLang, type Lang } from "./i18n";

/**
 * Separates text into Urdu and English parts, line by line, because one voice
 * cannot read both. Letters and bills in Pakistan often mix the two.
 */
export function splitByLanguage(text: string, fallback: Lang): { lang: Lang; text: string }[] {
  const parts: { lang: Lang; text: string }[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const last = parts.at(-1);
    // A line with only numbers has no language, so it stays with the line before it.
    const hasLetters = /\p{L}/u.test(line);
    const lang = hasLetters ? detectLang(line) : (last?.lang ?? fallback);
    if (last?.lang === lang) last.text += `\n${line}`;
    else parts.push({ lang, text: line });
  }
  return parts;
}

/**
 * Splits long text into short pieces at the ends of sentences.
 * Browsers can stop in the middle of long speech, and short pieces start faster.
 */
export function splitForSpeech(text: string, maxLength = 220): string[] {
  const sentences = text.match(/[^.!?۔؟\n]+[.!?۔؟]*\s*/g) ?? [];
  const pieces: string[] = [];
  let current = "";

  const push = () => {
    if (current.trim()) pieces.push(current.trim());
    current = "";
  };

  for (const sentence of sentences) {
    if (current.length + sentence.length > maxLength) push();
    if (sentence.length <= maxLength) {
      current += sentence;
      continue;
    }
    // One very long sentence: split it between words.
    for (const word of sentence.split(/\s+/)) {
      if (current.length + word.length + 1 > maxLength) push();
      current += `${word} `;
    }
  }
  push();
  return pieces;
}
