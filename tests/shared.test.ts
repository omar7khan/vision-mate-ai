import { describe, expect, it } from "vitest";
import { detectLang, strings } from "../lib/i18n";
import { fitWithin } from "../lib/photo";
import { photoType } from "../lib/server/photo-type";
import { allowRequest } from "../lib/server/rate-limit";
import { splitForSpeech } from "../lib/speech-text";

describe("fitWithin", () => {
  it("shrinks large photos and keeps their shape", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1280, height: 960 });
    expect(fitWithin(3000, 4000)).toEqual({ width: 960, height: 1280 });
  });
  it("does not enlarge small photos", () => {
    expect(fitWithin(640, 480)).toEqual({ width: 640, height: 480 });
  });
});

describe("photoType", () => {
  it("recognises real photo bytes", () => {
    expect(photoType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(photoType(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe("image/png");
    expect(photoType(new TextEncoder().encode("RIFF1234WEBP"))).toBe("image/webp");
  });
  it("rejects other files, even if they are called photos", () => {
    expect(photoType(new TextEncoder().encode("%PDF-1.7 pretending"))).toBeNull();
    expect(photoType(new Uint8Array())).toBeNull();
  });
});

describe("allowRequest", () => {
  it("blocks after the limit and allows again after a minute", () => {
    const start = 1_000_000;
    expect(allowRequest("a", 2, start)).toBe(true);
    expect(allowRequest("a", 2, start + 1)).toBe(true);
    expect(allowRequest("a", 2, start + 2)).toBe(false);
    expect(allowRequest("b", 2, start + 2)).toBe(true);
    expect(allowRequest("a", 2, start + 60_002)).toBe(true);
  });
});

describe("splitForSpeech", () => {
  it("keeps short text in one piece", () => {
    expect(splitForSpeech("Hello. How are you?")).toEqual(["Hello. How are you?"]);
  });
  it("splits at sentence ends in English and Urdu", () => {
    expect(splitForSpeech("One two. Three four.", 12)).toEqual(["One two.", "Three four."]);
    expect(splitForSpeech("یہ بل ہے۔ رقم یہ ہے۔", 12)).toEqual(["یہ بل ہے۔", "رقم یہ ہے۔"]);
  });
  it("splits one very long sentence without losing words", () => {
    const long = Array.from({ length: 100 }, (_, i) => `word${i}`).join(" ");
    const pieces = splitForSpeech(long, 60);
    expect(pieces.every((piece) => piece.length <= 60)).toBe(true);
    expect(pieces.join(" ")).toBe(long);
  });
  it("returns nothing for empty text", () => {
    expect(splitForSpeech("  ")).toEqual([]);
  });
});

describe("languages", () => {
  it("detects Urdu and English text", () => {
    expect(detectLang("بجلی کا بل")).toBe("ur");
    expect(detectLang("Electricity bill")).toBe("en");
  });
  it("has no empty text in either language", () => {
    const check = (value: unknown): void => {
      if (typeof value === "string") expect(value.trim()).not.toBe("");
      else if (value && typeof value === "object") Object.values(value).forEach(check);
    };
    check(strings);
  });
});
