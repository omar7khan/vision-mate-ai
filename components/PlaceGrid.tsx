import type { Direction } from "@/lib/direction";

const ROWS = ["upper", "middle", "lower"] as const;
const COLUMNS = ["left", "centre", "right"] as const;

/**
 * Shows the direction as a 3x3 grid for people with some sight.
 * It is always drawn left to right, because left in the photo is left in Urdu too.
 * Screen readers skip it: the sentence above says the same thing.
 */
export function PlaceGrid({ direction }: { direction: Direction }) {
  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className="mx-auto grid aspect-square w-full max-w-60 grid-cols-3 grid-rows-3 gap-1 rounded-xl border-3 border-ink bg-ink p-1"
    >
      {ROWS.flatMap((row) =>
        COLUMNS.map((column) => {
          const here = row === direction.row && column === direction.column;
          return (
            <div
              key={`${row}-${column}`}
              className={`flex items-center justify-center ${here ? "bg-signal" : "bg-white"}`}
            >
              {here && <div className="size-8 rounded-full bg-ink" />}
            </div>
          );
        }),
      )}
    </div>
  );
}
