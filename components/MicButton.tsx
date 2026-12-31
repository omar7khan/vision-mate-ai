"use client";
// Speech input with the browser's Web Speech API. If the browser does not
// support it, the button is not shown, and typing still works.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { stopSpeaking } from "@/lib/speech";
import { useApp } from "./AppProvider";
import { Button } from "./Button";

// TypeScript does not include types for this API, so we describe what we use.
type Recognition = {
  lang: string;
  onresult: ((event: { results: { transcript: string }[][] }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionClass = new () => Recognition;

function getRecognition(): RecognitionClass | undefined {
  const w = window as unknown as Record<string, RecognitionClass | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const neverChanges = () => () => {};

export function MicButton({ onText }: { onText: (text: string) => void }) {
  const { lang, t, say } = useApp();
  const supported = useSyncExternalStore(
    neverChanges,
    () => Boolean(getRecognition()),
    () => false,
  );
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);

  useEffect(() => () => recognition.current?.abort(), []);

  if (!supported) return null;

  function start() {
    stopSpeaking(); // otherwise the microphone hears the app itself
    const listener = new (getRecognition()!)();
    recognition.current = listener;
    listener.lang = lang === "ur" ? "ur-PK" : "en-US";
    listener.onresult = (event) => onText(event.results[0][0].transcript.trim());
    listener.onerror = (event) => {
      if (event.error !== "aborted") say(t.mic.failed);
    };
    listener.onend = () => setListening(false);
    listener.start();
    setListening(true);
  }

  return (
    <Button
      aria-pressed={listening}
      className={listening ? "bg-ink text-white" : ""}
      onClick={() => (listening ? recognition.current?.stop() : start())}
    >
      {listening ? t.mic.listening : t.mic.start}
    </Button>
  );
}
