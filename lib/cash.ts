// All the money arithmetic. The AI only lists the notes it sees; it never adds.

/** Notes in circulation, checked on the State Bank of Pakistan website on 31 December 2026. */
export const DENOMINATIONS = [10, 20, 50, 75, 100, 500, 1000, 5000];

export type CashTotal = {
  total: number;
  /** One entry for each kind of note, largest first. */
  groups: { value: number; count: number }[];
  /** Notes that could not be read, including any value that is not a real note. */
  unclear: number;
};

export function totalCash(noteValues: number[], unreadable: number): CashTotal {
  const counts = new Map<number, number>();
  let unclear = Math.max(0, unreadable);
  for (const value of noteValues) {
    if (DENOMINATIONS.includes(value)) counts.set(value, (counts.get(value) ?? 0) + 1);
    else unclear++; // for example 200: no such note, so the AI misread it
  }
  const groups = [...counts]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.value - a.value);
  const total = groups.reduce((sum, { value, count }) => sum + value * count, 0);
  return { total, groups, unclear };
}

export type Comparison = { kind: "match" | "short" | "extra"; amount: number };

/** Compares the counted cash with the amount the user expected. */
export function compareCash(total: number, expected: number): Comparison {
  if (total === expected) return { kind: "match", amount: 0 };
  return total < expected
    ? { kind: "short", amount: expected - total }
    : { kind: "extra", amount: total - expected };
}

/** Reads an amount typed as 1500, "1,500", "Rs 1500" or "۱۵۰۰". Returns null if it is not one. */
export function parseAmount(text: string): number | null {
  const digits = text
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)) // Urdu digits
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)) // Arabic digits
    .replace(/rs\.?|pkr|rupees|روپے|[\s,،٬]/gi, "");
  if (!/^\d{1,8}$/.test(digits)) return null;
  return Number(digits);
}
