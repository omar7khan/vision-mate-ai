"use client";
import type { ErrorCode } from "@/lib/errors";
import { useApp } from "./AppProvider";
import { Button } from "./Button";
import { StepHeading } from "./StepHeading";

/** Shown while the AI is working. The words are also spoken. */
export function Working({ text }: { text: string }) {
  return (
    <>
      <StepHeading>{text}</StepHeading>
      <div aria-hidden="true" className="paving paving-moving rounded-xl" />
    </>
  );
}

/** Shown when something goes wrong, always with a way to continue. */
export function Problem({ error, onRetry }: { error: ErrorCode; onRetry: () => void }) {
  const { t, say } = useApp();
  return (
    <>
      <StepHeading>{t.errors[error]}</StepHeading>
      <Button look="main" onClick={onRetry}>
        {t.tryAgain}
      </Button>
      <Button onClick={() => say(t.errors[error])}>{t.repeat}</Button>
    </>
  );
}
