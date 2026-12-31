// Decides what to tell the user after a search. The AI reports what it sees;
// this code chooses the sentence and works out the direction.
import { boxToDirection, isValidBox, type Direction } from "./direction";
import type { Strings } from "./i18n";
import type { FindReply } from "./schemas";

export const QUICK_ITEMS = ["keys", "glasses", "phone", "bottle", "remote", "wallet"] as const;
export type QuickItem = (typeof QUICK_ITEMS)[number];

export function isQuickItem(item: string): item is QuickItem {
  return QUICK_ITEMS.includes(item as QuickItem);
}

export type FindAnswer = { text: string; direction: Direction | null };

export function findAnswer(reply: FindReply, item: string, t: Strings): FindAnswer {
  const words = t.find;
  const quick = isQuickItem(item) ? words.items[item] : null;
  const name = quick?.button ?? (reply.item_name.trim() || item);

  if (!reply.found) {
    if (reply.photo_problem !== "none") {
      return { text: t.photoProblems[reply.photo_problem], direction: null };
    }
    return { text: `${words.notFound(name)} ${reply.search_tip}`.trim(), direction: null };
  }

  // Never give a place we are not sure about.
  if (reply.confidence === "low" || !isValidBox(reply.box_2d)) {
    return { text: words.unsure, direction: null };
  }

  const direction = boxToDirection(reply.box_2d);
  const landmark = reply.landmark?.trim().replace(/[.۔]$/, "");
  const place =
    words.places[direction.row][direction.column] + (landmark ? words.comma + landmark : "");
  const sentence = quick
    ? words.foundQuick(quick.subject, quick.verb, place)
    : words.foundOther(name, place);
  const several = reply.count > 1 ? ` ${words.several(reply.count)}` : "";
  return { text: sentence + several, direction };
}
