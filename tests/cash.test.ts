import { describe, expect, it } from "vitest";
import { compareCash, DENOMINATIONS, parseAmount, totalCash } from "../lib/cash";
import { cashAnswer, comparisonText } from "../lib/cash-answer";
import { strings } from "../lib/i18n";
import type { CashReply } from "../lib/schemas";

const reply = (values: number[], more: Partial<CashReply> = {}): CashReply => ({
  photo_problem: "none",
  notes: values.map((denomination) => ({ denomination })),
  unreadable_count: 0,
  confidence: "high",
  ...more,
});

describe("totalCash", () => {
  it("adds notes and groups them, largest first", () => {
    expect(totalCash([100, 500, 1000, 500], 0)).toEqual({
      total: 2100,
      groups: [
        { value: 1000, count: 1 },
        { value: 500, count: 2 },
        { value: 100, count: 1 },
      ],
      unclear: 0,
    });
  });
  it("knows every note in circulation", () => {
    expect(totalCash(DENOMINATIONS, 0).total).toBe(6755);
  });
  it("returns zero for no notes", () => {
    expect(totalCash([], 0)).toEqual({ total: 0, groups: [], unclear: 0 });
  });
  it("counts a value that is not a real note as unclear, and does not add it", () => {
    expect(totalCash([500, 200, 5], 1)).toEqual({
      total: 500,
      groups: [{ value: 500, count: 1 }],
      unclear: 3,
    });
  });
});

describe("compareCash", () => {
  it("finds matching, short and extra amounts", () => {
    expect(compareCash(1500, 1500)).toEqual({ kind: "match", amount: 0 });
    expect(compareCash(1100, 1500)).toEqual({ kind: "short", amount: 400 });
    expect(compareCash(1600, 1500)).toEqual({ kind: "extra", amount: 100 });
  });
});

describe("parseAmount", () => {
  it("reads English and Urdu digits, commas and Rs", () => {
    for (const text of ["1500", " 1,500 ", "Rs 1500", "Rs.1500", "۱۵۰۰", "۱،۵۰۰ روپے"]) {
      expect(parseAmount(text)).toBe(1500);
    }
  });
  it("rejects anything else", () => {
    for (const text of ["", "abc", "-500", "12.5", "15 or 20", "999999999"]) {
      expect(parseAmount(text)).toBeNull();
    }
  });
});

describe("cashAnswer", () => {
  it("says the total first, then the notes", () => {
    expect(cashAnswer(reply([500, 1000, 500]), strings.en).text).toBe(
      "2,000 rupees in total: one note of 1000, 2 notes of 500.",
    );
  });
  it("warns that the total may be incomplete when a note is unclear", () => {
    const answer = cashAnswer(reply([500], { unreadable_count: 1 }), strings.en);
    expect(answer.text).toContain("One note is unclear, so the total may be incomplete.");
  });
  it("gives no total when confidence is low", () => {
    const answer = cashAnswer(reply([500], { confidence: "low" }), strings.en);
    expect(answer).toEqual({ text: strings.en.cash.unsure, hasTotal: false });
  });
  it("handles no notes, only unclear notes, and a dark photo", () => {
    expect(cashAnswer(reply([]), strings.en).text).toBe(strings.en.cash.noNotes);
    expect(cashAnswer(reply([], { unreadable_count: 2 }), strings.en).text).toBe(
      strings.en.cash.allUnclear,
    );
    expect(cashAnswer(reply([], { photo_problem: "dark" }), strings.ur).text).toBe(
      strings.ur.photoProblems.dark,
    );
  });
});

describe("comparisonText", () => {
  it("says how much is short or extra", () => {
    expect(comparisonText(reply([1000]), 1500, strings.en)).toBe("This is 500 rupees short.");
    expect(comparisonText(reply([1000, 1000]), 1500, strings.ur)).toBe("500 روپے زیادہ ہیں۔");
  });
  it("keeps the warning when a note is unclear, even if the amount matches", () => {
    const text = comparisonText(reply([1000], { unreadable_count: 1 }), 1000, strings.en);
    expect(text).toBe("This matches the amount you expected. The total may be incomplete.");
  });
});
