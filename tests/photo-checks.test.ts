import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { compare, normalise } from "../scripts/photo-checks.mjs";

describe("compare", () => {
  it("passes when everything matches", () => {
    expect(compare({ found: true, place: "lower left" }, { found: true, place: "lower left" }, "en")).toEqual([]);
  });
  it("reports every difference", () => {
    expect(compare({ found: false }, { found: true }, "en")).toHaveLength(1);
    expect(compare({ total: 1650, min_unclear: 1 }, { total: 1600, unclear: 0 }, "en")).toHaveLength(2);
    expect(compare({ text_has: ["6,480"], answer_has: ["18 January"] }, {}, "en")).toHaveLength(2);
  });
  it("accepts not found or the right place for a hard photo, but not a wrong place", () => {
    const expected = { place_if_found: "lower left" };
    expect(compare(expected, { found: false, place: null }, "en")).toEqual([]);
    expect(compare(expected, { found: true, place: "lower left" }, "en")).toEqual([]);
    expect(compare(expected, { found: true, place: "upper right" }, "en")).toHaveLength(1);
  });
  it("treats Urdu and English digits and commas as the same", () => {
    expect(normalise("Rs ۶,۴۸۰")).toBe("rs 6480");
    expect(compare({ comparison: "350" }, { comparison: "۳۵۰ روپے کم ہیں۔" }, "ur")).toEqual([]);
  });
  it("fails an Urdu answer written in English letters", () => {
    expect(compare({}, { spoken: "akhri tarikh hai" }, "ur")).toHaveLength(1);
  });
});

describe("expected.json", () => {
  const { cases } = JSON.parse(fs.readFileSync("test-images/expected.json", "utf8"));
  it("has at least five cases for each feature, with different ids", () => {
    for (const feature of ["find", "cash", "read"]) {
      expect(cases.filter((c: { feature: string }) => c.feature === feature).length).toBeGreaterThanOrEqual(5);
    }
    expect(new Set(cases.map((c: { id: string }) => c.id)).size).toBe(cases.length);
  });
});
