import { describe, expect, it } from "vitest";
import { boxToDirection, isValidBox, type Box } from "../lib/direction";

/** Makes a small box around a centre point. */
const around = (y: number, x: number, half = 20): Box => [y - half, x - half, y + half, x + half];

describe("boxToDirection", () => {
  it.each([
    [150, 150, "upper", "left"],
    [150, 500, "upper", "centre"],
    [150, 850, "upper", "right"],
    [500, 150, "middle", "left"],
    [500, 500, "middle", "centre"],
    [500, 850, "middle", "right"],
    [850, 150, "lower", "left"],
    [850, 500, "lower", "centre"],
    [850, 850, "lower", "right"],
  ])("centre at y=%i, x=%i is %s %s", (y, x, row, column) => {
    expect(boxToDirection(around(y, x))).toEqual({ row, column });
  });

  it("handles boxes that touch the corners of the photo", () => {
    expect(boxToDirection([0, 0, 100, 100])).toEqual({ row: "upper", column: "left" });
    expect(boxToDirection([0, 900, 100, 1000])).toEqual({ row: "upper", column: "right" });
    expect(boxToDirection([900, 0, 1000, 100])).toEqual({ row: "lower", column: "left" });
    expect(boxToDirection([900, 900, 1000, 1000])).toEqual({ row: "lower", column: "right" });
  });

  it("changes direction just before and after each line of the grid", () => {
    expect(boxToDirection([323, 323, 343, 343])).toEqual({ row: "upper", column: "left" });
    expect(boxToDirection([324, 324, 344, 344])).toEqual({ row: "middle", column: "centre" });
    expect(boxToDirection([656, 656, 676, 676])).toEqual({ row: "middle", column: "centre" });
    expect(boxToDirection([657, 657, 677, 677])).toEqual({ row: "lower", column: "right" });
  });

  it("uses the centre of a large box", () => {
    expect(boxToDirection([0, 0, 1000, 1000])).toEqual({ row: "middle", column: "centre" });
    expect(boxToDirection([0, 0, 1000, 200])).toEqual({ row: "middle", column: "left" });
  });

  it("does not mix up height and width", () => {
    // Near the top (small y) and on the right (large x).
    expect(boxToDirection([50, 800, 150, 950])).toEqual({ row: "upper", column: "right" });
  });
});

describe("isValidBox", () => {
  it("accepts a normal box and the whole photo", () => {
    expect(isValidBox([10, 20, 30, 40])).toBe(true);
    expect(isValidBox([0, 0, 1000, 1000])).toBe(true);
  });
  it("rejects missing, reversed, empty and outside boxes", () => {
    expect(isValidBox(null)).toBe(false);
    expect(isValidBox([10, 20, 30])).toBe(false);
    expect(isValidBox([30, 20, 10, 40])).toBe(false);
    expect(isValidBox([10, 20, 10, 40])).toBe(false);
    expect(isValidBox([-5, 20, 30, 40])).toBe(false);
    expect(isValidBox([10, 20, 30, 1200])).toBe(false);
    expect(isValidBox([10, 20, NaN, 40])).toBe(false);
  });
});
