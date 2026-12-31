"use client";
// The steps every feature shares: photo -> working -> result or error.
import { useCallback, useEffect, useRef, useState } from "react";
import { AppError, type ErrorCode } from "@/lib/errors";
import { stopSpeaking } from "@/lib/speech";
import { useApp } from "./AppProvider";

type Task<T> =
  | { step: "photo" }
  | { step: "working" }
  | { step: "result"; result: T }
  | { step: "error"; error: ErrorCode };

export function usePhotoTask<T>() {
  const { t, say } = useApp();
  const [task, setTask] = useState<Task<T>>({ step: "photo" });
  const run = useRef(0); // lets us ignore an answer that arrives after the user went back

  const reset = useCallback(() => {
    run.current++;
    stopSpeaking();
    setTask({ step: "photo" });
  }, []);

  useEffect(
    () => () => {
      run.current++;
      stopSpeaking();
    },
    [],
  );

  function fail(error: unknown) {
    const code = error instanceof AppError ? error.code : "server";
    setTask({ step: "error", error: code });
    say(t.errors[code]);
  }

  async function start(progress: string, work: () => Promise<T>, spoken: (result: T) => string) {
    const thisRun = ++run.current;
    setTask({ step: "working" });
    say(progress, { cloudVoice: false });
    try {
      const result = await work();
      if (thisRun !== run.current) return;
      navigator.vibrate?.(80);
      setTask({ step: "result", result });
      say(spoken(result));
    } catch (error) {
      if (thisRun === run.current) fail(error);
    }
  }

  return { task, start, fail, reset };
}
