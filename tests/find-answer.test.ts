import { describe, expect, it } from "vitest";
import { findAnswer } from "../lib/find-answer";
import { strings } from "../lib/i18n";
import type { FindReply } from "../lib/schemas";

const reply: FindReply = {
  photo_problem: "none",
  found: true,
  item_name: "keys",
  count: 1,
  box_2d: [800, 50, 900, 200],
  landmark: "beside the blue cup",
  confidence: "high",
  search_tip: "",
};

describe("findAnswer", () => {
  it("gives a short answer with the direction and landmark", () => {
    const answer = findAnswer(reply, "keys", strings.en);
    expect(answer.text).toBe("Your keys are on the lower left, beside the blue cup.");
    expect(answer.direction).toEqual({ row: "lower", column: "left" });
  });

  it("puts the Urdu verb at the end of the place", () => {
    const answer = findAnswer({ ...reply, landmark: null }, "keys", strings.ur);
    expect(answer.text).toBe("آپ کی چابیاں نیچے بائیں طرف ہیں۔");
  });

  it("uses the AI's name for a typed item", () => {
    const answer = findAnswer({ ...reply, item_name: "comb" }, "kanghi", strings.en);
    expect(answer.text).toBe("I found comb, on the lower left, beside the blue cup.");
  });

  it("says when there are several", () => {
    expect(findAnswer({ ...reply, count: 3 }, "keys", strings.en).text).toContain("I can see 3.");
  });

  it("gives no place when confidence is low or the box is unusable", () => {
    for (const unsure of [
      { ...reply, confidence: "low" as const },
      { ...reply, box_2d: null },
      { ...reply, box_2d: [900, 50, 800, 200] },
    ]) {
      const answer = findAnswer(unsure, "keys", strings.en);
      expect(answer).toEqual({ text: strings.en.find.unsure, direction: null });
    }
  });

  it("says the item was not found and gives the search tip", () => {
    const answer = findAnswer(
      { ...reply, found: false, box_2d: null, search_tip: "Point at the sofa." },
      "keys",
      strings.en,
    );
    expect(answer.text).toBe("I cannot see this in the photo: Keys. Point at the sofa.");
    expect(answer.direction).toBeNull();
  });

  it("explains a photo problem", () => {
    const answer = findAnswer(
      { ...reply, found: false, photo_problem: "dark" },
      "keys",
      strings.en,
    );
    expect(answer.text).toBe(strings.en.photoProblems.dark);
  });
});
