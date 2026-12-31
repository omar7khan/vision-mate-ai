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
