// Chooses the sentences for the Cash Checker, using the totals from lib/cash.ts.
import { compareCash, totalCash } from "./cash";
import type { Strings } from "./i18n";
import type { CashReply } from "./schemas";

const money = (amount: number) => amount.toLocaleString("en-US");

export type CashAnswer = {
  text: string;
  /** True if there is a total that can be compared with an expected amount. */
  hasTotal: boolean;
};

export function cashAnswer(reply: CashReply, t: Strings): CashAnswer {
  const words = t.cash;
  const { total, groups, unclear } = totalCash(
    reply.notes.map((note) => note.denomination),
    reply.unreadable_count,
  );

  if (total === 0) {
    if (reply.photo_problem !== "none") {
      return { text: t.photoProblems[reply.photo_problem], hasTotal: false };
    }
    return { text: unclear > 0 ? words.allUnclear : words.noNotes, hasTotal: false };
  }
  if (reply.confidence === "low") return { text: words.unsure, hasTotal: false };

  const list = groups.map(({ value, count }) => words.group(value, count)).join(t.find.comma);
  const sentences = [words.total(money(total)), `${list}${words.stop}`];
  if (unclear > 0) sentences.push(words.unclear(unclear));
  else if (reply.photo_problem !== "none") sentences.push(words.maybeIncomplete);
  return { text: sentences.join(" "), hasTotal: true };
}

export function comparisonText(reply: CashReply, expected: number, t: Strings): string {
  const words = t.cash;
  const { total, unclear } = totalCash(
    reply.notes.map((note) => note.denomination),
    reply.unreadable_count,
  );
  const { kind, amount } = compareCash(total, expected);
  const sentence = kind === "match" ? words.match : words[kind](money(amount));
  const complete = unclear === 0 && reply.photo_problem === "none";
  return complete ? sentence : `${sentence} ${words.maybeIncomplete}`;
}
