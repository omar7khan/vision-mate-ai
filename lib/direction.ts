// Turns the AI's box into a direction on a 3x3 grid.
// The AI only draws the box. This code decides the direction, so the rule is
// always the same and we can test it.

/** [ymin, xmin, ymax, xmax], each from 0 to 1000. This is Gemini's format. */
export type Box = [number, number, number, number];

export type Row = "upper" | "middle" | "lower";
export type Column = "left" | "centre" | "right";
export type Direction = { row: Row; column: Column };

const SCALE = 1000;

/** A usable box has four numbers inside the photo and a real width and height. */
export function isValidBox(box: readonly number[] | null | undefined): box is Box {
  if (!box || box.length !== 4) return false;
  const [ymin, xmin, ymax, xmax] = box;
  const inside = box.every((n) => Number.isFinite(n) && n >= 0 && n <= SCALE);
  return inside && ymax > ymin && xmax > xmin;
}

/** Splits the photo into three equal parts. A point exactly on a line counts as the middle part. */
function third<T>(position: number, first: T, second: T, last: T): T {
  if (position < SCALE / 3) return first;
  if (position > (SCALE * 2) / 3) return last;
  return second;
}

/** Uses the centre point of the box, because a large item can touch several parts. */
export function boxToDirection([ymin, xmin, ymax, xmax]: Box): Direction {
  return {
    row: third((ymin + ymax) / 2, "upper", "middle", "lower"),
    column: third((xmin + xmax) / 2, "left", "centre", "right"),
  };
}
