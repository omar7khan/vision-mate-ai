"use client";
// Feature 3: Read and Ask. Hear a summary, the full text, and answers about it.
import { useEffect, useRef, useState } from "react";
import { postForm } from "@/lib/api-client";
import { AppError } from "@/lib/errors";
import { detectLang } from "@/lib/i18n";
import { askAnswer, fullText, readAnswer } from "@/lib/read-answer";
import type { AskReply, ReadReply } from "@/lib/schemas";
import { stopSpeaking } from "@/lib/speech";
import { useApp } from "./AppProvider";
import { Button } from "./Button";
import { MicButton } from "./MicButton";
import { PhotoInput } from "./PhotoInput";
import { Screen } from "./Screen";
import { StepHeading } from "./StepHeading";
import { Problem, Working } from "./TaskStatus";
import { usePhotoTask } from "./usePhotoTask";

export function ReadScreen({ sample }: { sample?: string }) {
  const { lang, t } = useApp();
  const { task, start, fail, reset } = usePhotoTask<ReadReply>();

  function read(photo: Blob) {
    void start(
      t.read.looking,
      () => postForm<ReadReply>("/api/read", { photo, lang }),
      (reply) => readAnswer(reply, t).text,
    );
  }

  if (task.step === "photo") {
    return (
      <Screen>
        <StepHeading>{t.read.photoTitle}</StepHeading>
        <p className="text-xl">{t.read.advice}</p>
        <PhotoInput onPhoto={read} onError={fail} sample={sample} />
      </Screen>
    );
  }

  return (
    <Screen onBack={reset}>
      {task.step === "working" && <Working text={t.read.looking} />}
      {task.step === "error" && <Problem error={task.error} onRetry={reset} />}
      {task.step === "result" && <ReadResult reply={task.result} onRetry={reset} />}
    </Screen>
  );
}

function ReadResult({ reply, onRetry }: { reply: ReadReply; onRetry: () => void }) {
  const { lang, t, say } = useApp();
  const [showAll, setShowAll] = useState(false);
  const [typed, setTyped] = useState("");
  const [asking, setAsking] = useState(false);
  const [response, setResponse] = useState("");
  const open = useRef(true); // false after the user leaves, so a late answer stays silent

  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);

  const answer = readAnswer(reply, t);
  const everything = fullText(reply);

  function readEverything() {
    setShowAll(true);
    say(everything, { lang: detectLang(everything) });
  }

  async function ask(question: string) {
    const text = question.trim().slice(0, 300);
    if (!text || asking) return;
    setTyped(text);
    setAsking(true);
    setResponse("");
    say(t.read.asking, { cloudVoice: false });
    let spoken: string;
    try {
      const result = await postForm<AskReply>("/api/ask", {
        text: reply.full_text.slice(0, 20_000),
        question: text,
        lang,
      });
      spoken = askAnswer(result, reply.is_medicine, t);
    } catch (error) {
      spoken = t.errors[error instanceof AppError ? error.code : "server"];
    }
    if (!open.current) return;
    setAsking(false);
    setResponse(spoken);
    navigator.vibrate?.(80);
    say(spoken);
  }

  return (
    <>
      <StepHeading>{t.result}</StepHeading>
      <p className="text-2xl font-bold">{answer.text}</p>

      {answer.hasText ? (
        <>
          <Button look="main" onClick={readEverything}>
            {t.read.readAll}
          </Button>
          <Button onClick={stopSpeaking}>{t.stopVoice}</Button>
          {showAll && (
            <section aria-label={t.read.fullText} className="rounded-xl border-3 border-ink bg-white p-4">
              {everything.split("\n").map((line, i) => (
                <p key={i} dir="auto" lang={detectLang(line)} className="text-xl">
                  {line}
                </p>
              ))}
            </section>
          )}

          <form
            className="flex flex-col gap-3 border-t-3 border-ink pt-4"
            onSubmit={(event) => {
              event.preventDefault();
              void ask(typed);
            }}
          >
            <label htmlFor="question" className="text-xl font-bold">
              {t.read.askLabel}
            </label>
            <MicButton onText={ask} />
            <input
              id="question"
              value={typed}
              maxLength={300}
              autoComplete="off"
              dir="auto"
              onChange={(event) => setTyped(event.target.value)}
              className="min-h-16 rounded-xl border-3 border-ink bg-white px-4 text-xl"
            />
            <Button type="submit" aria-disabled={asking}>
              {asking ? t.read.asking : t.read.ask}
            </Button>
          </form>
          {response && <p className="text-2xl font-bold">{response}</p>}
          <Button onClick={() => say(response || answer.text)}>{t.repeat}</Button>
          <Button onClick={onRetry}>{t.tryAgain}</Button>
        </>
      ) : (
        <>
          <Button look="main" onClick={onRetry}>
            {t.tryAgain}
          </Button>
          <Button onClick={() => say(answer.text)}>{t.repeat}</Button>
        </>
      )}
    </>
  );
}
