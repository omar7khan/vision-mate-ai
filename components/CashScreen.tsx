"use client";
// Feature 2: Cash Checker. Take a photo of banknotes and hear the total.
import { useState } from "react";
import { postForm } from "@/lib/api-client";
import { parseAmount } from "@/lib/cash";
import { cashAnswer, comparisonText } from "@/lib/cash-answer";
import type { CashReply } from "@/lib/schemas";
import { useApp } from "./AppProvider";
import { Button } from "./Button";
import { PhotoInput } from "./PhotoInput";
import { Screen } from "./Screen";
import { StepHeading } from "./StepHeading";
import { Problem, Working } from "./TaskStatus";
import { usePhotoTask } from "./usePhotoTask";

export function CashScreen({ sample }: { sample?: string }) {
  const { t, say } = useApp();
  const { task, start, fail, reset } = usePhotoTask<CashReply>();

  function count(photo: Blob) {
    void start(
      t.cash.looking,
      () => postForm<CashReply>("/api/cash", { photo }),
      (reply) => cashAnswer(reply, t).text,
    );
  }

  if (task.step === "photo") {
    return (
      <Screen>
        <StepHeading>{t.cash.photoTitle}</StepHeading>
        <p className="text-xl">{t.cash.advice}</p>
        <PhotoInput onPhoto={count} onError={fail} sample={sample} />
      </Screen>
    );
  }

  return (
    <Screen onBack={reset}>
      {task.step === "working" && <Working text={t.cash.looking} />}
      {task.step === "error" && <Problem error={task.error} onRetry={reset} />}
      {task.step === "result" && (
        <CashResult reply={task.result} onRetry={reset} say={say} />
      )}
    </Screen>
  );
}

type ResultProps = { reply: CashReply; onRetry: () => void; say: (text: string) => void };

function CashResult({ reply, onRetry, say }: ResultProps) {
  const { t } = useApp();
  const [typed, setTyped] = useState("");
  const [comparison, setComparison] = useState("");
  const answer = cashAnswer(reply, t);

  function compare(event: React.FormEvent) {
    event.preventDefault();
    const expected = parseAmount(typed);
    const text = expected === null ? t.cash.badAmount : comparisonText(reply, expected, t);
    setComparison(text);
    say(text);
  }

  return (
    <>
      <StepHeading>{t.result}</StepHeading>
      <p className="text-3xl font-bold">{answer.text}</p>
      {comparison && <p className="text-3xl font-bold">{comparison}</p>}
      <Button look="main" onClick={onRetry}>
        {t.tryAgain}
      </Button>
      <Button onClick={() => say(`${answer.text} ${comparison}`.trim())}>{t.repeat}</Button>
      {answer.hasTotal && (
        <form onSubmit={compare} className="flex flex-col gap-3">
          <label htmlFor="expected" className="text-xl font-bold">
            {t.cash.expectedLabel}
          </label>
          <input
            id="expected"
            value={typed}
            inputMode="numeric"
            autoComplete="off"
            maxLength={20}
            onChange={(event) => setTyped(event.target.value)}
            className="min-h-16 rounded-xl border-3 border-ink bg-white px-4 text-xl"
          />
          <Button type="submit">{t.cash.compare}</Button>
        </form>
      )}
    </>
  );
}
