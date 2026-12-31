"use client";
// Feature 1: Find My Item. Choose an item, take a photo, hear where it is.
import { useState } from "react";
import { postForm } from "@/lib/api-client";
import { findAnswer, isQuickItem, QUICK_ITEMS } from "@/lib/find-answer";
import type { FindReply } from "@/lib/schemas";
import { useApp } from "./AppProvider";
import { Button } from "./Button";
import { MicButton } from "./MicButton";
import { PhotoInput } from "./PhotoInput";
import { PlaceGrid } from "./PlaceGrid";
import { Screen } from "./Screen";
import { StepHeading } from "./StepHeading";
import { Problem, Working } from "./TaskStatus";
import { usePhotoTask } from "./usePhotoTask";

export function FindScreen({ sample }: { sample?: string }) {
  const { lang, t, say } = useApp();
  const { task, start, fail, reset } = usePhotoTask<FindReply>();
  const [item, setItem] = useState<string | null>(null);
  const [typed, setTyped] = useState("");

  function chooseAnother() {
    reset();
    setItem(null);
  }

  if (item === null) {
    return (
      <Screen>
        <StepHeading>{t.find.question}</StepHeading>
        <div className="grid grid-cols-2 gap-3">
          {QUICK_ITEMS.map((quick) => (
            <Button key={quick} className="min-h-20 text-2xl" onClick={() => setItem(quick)}>
              {t.find.items[quick].button}
            </Button>
          ))}
        </div>
        <MicButton onText={(text) => setItem(text.slice(0, 60) || null)} />
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (typed.trim()) setItem(typed.trim());
          }}
        >
          <label htmlFor="item" className="text-xl font-bold">
            {t.find.typeLabel}
          </label>
          <input
            id="item"
            value={typed}
            maxLength={60}
            autoComplete="off"
            onChange={(event) => setTyped(event.target.value)}
            className="min-h-16 rounded-xl border-3 border-ink bg-white px-4 text-xl"
          />
          <Button type="submit">{t.find.next}</Button>
        </form>
      </Screen>
    );
  }

  const label = isQuickItem(item) ? t.find.items[item].button : item;

  function search(photo: Blob) {
    void start(
      t.find.looking(label),
      () => postForm<FindReply>("/api/find", { photo, item: item!, lang }),
      (reply) => findAnswer(reply, item!, t).text,
    );
  }

  if (task.step === "photo") {
    return (
      <Screen onBack={chooseAnother}>
        <StepHeading>{t.find.photoTitle(label)}</StepHeading>
        <PhotoInput onPhoto={search} onError={fail} sample={sample} />
      </Screen>
    );
  }

  if (task.step === "working") {
    return (
      <Screen onBack={reset}>
        <Working text={t.find.looking(label)} />
      </Screen>
    );
  }

  if (task.step === "error") {
    return (
      <Screen onBack={reset}>
        <Problem error={task.error} onRetry={reset} />
      </Screen>
    );
  }

  const answer = findAnswer(task.result, item, t);
  return (
    <Screen onBack={reset}>
      <StepHeading>{t.result}</StepHeading>
      <p className="text-3xl font-bold">{answer.text}</p>
      {answer.direction && <PlaceGrid direction={answer.direction} />}
      <Button look="main" className="min-h-28 text-3xl" onClick={reset}>
        {t.find.checkAgain}
      </Button>
      <Button onClick={() => say(answer.text)}>{t.repeat}</Button>
      <Button onClick={chooseAnother}>{t.find.another}</Button>
    </Screen>
  );
}
