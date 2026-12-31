// Speaks text aloud in the browser.
// 1. Use the phone's own voice if it has one for the language.
// 2. Otherwise ask our server for audio (many phones have no Urdu voice).
// 3. If both fail, stay silent: the text is on screen and in the live region.
import { splitByLanguage, splitForSpeech } from "./speech-text";
import type { Lang } from "./i18n";

let currentRun = 0; // goes up each time, so an older speech knows it must stop
let audioContext: AudioContext | null = null;
let playing: AudioBufferSourceNode | null = null;

/**
 * Browsers only allow sound after the user touches the page.
 * Call this from a tap or key press, so that later speech is allowed.
 */
export function unlockAudio() {
  audioContext ??= new AudioContext();
  if (audioContext.state === "suspended") void audioContext.resume();
}

export function stopSpeaking() {
  currentRun++;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  playing?.stop();
  playing = null;
}

/** The voice list can load late, so wait up to one second for it. */
async function findVoice(lang: Lang): Promise<SpeechSynthesisVoice | undefined> {
  if (!("speechSynthesis" in window)) return undefined;
  const synth = window.speechSynthesis;
  if (synth.getVoices().length === 0) {
    await new Promise<void>((resolve) => {
      synth.addEventListener("voiceschanged", () => resolve(), { once: true });
      setTimeout(resolve, 1000);
    });
  }
  return synth.getVoices().find((voice) => voice.lang.toLowerCase().startsWith(lang));
}

function speakOnDevice(text: string, voice: SpeechSynthesisVoice): Promise<void> {
  return new Promise((resolve) => {
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.onend = () => resolve();
    speech.onerror = () => resolve();
    window.speechSynthesis.speak(speech);
  });
}

// The last few pieces of server audio, so "Repeat" does not use the free limit.
// This is only in memory and disappears when the page is closed.
const recentAudio = new Map<string, AudioBuffer>();
const MAX_RECENT = 6;

async function fetchAudio(text: string): Promise<AudioBuffer | null> {
  const saved = recentAudio.get(text);
  if (saved) return saved;
  try {
    const response = await fetch("/api/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!response.ok || !audioContext) return null;
    const audio = await audioContext.decodeAudioData(await response.arrayBuffer());
    recentAudio.set(text, audio);
    if (recentAudio.size > MAX_RECENT) recentAudio.delete(recentAudio.keys().next().value!);
    return audio;
  } catch {
    return null;
  }
}

function playAudio(buffer: AudioBuffer): Promise<void> {
  return new Promise((resolve) => {
    const source = audioContext!.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext!.destination);
    source.onended = () => resolve();
    playing = source;
    source.start();
  });
}

/**
 * Speaks the text, stopping anything already being spoken.
 * lang is used only when the text has no letters to detect a language from.
 * Set cloudVoice to false for short progress messages, to save the free limit.
 */
export async function speak(text: string, lang: Lang, cloudVoice = true) {
  stopSpeaking();
  const run = currentRun;

  const pieces: { text: string; voice?: SpeechSynthesisVoice }[] = [];
  for (const part of splitByLanguage(text, lang)) {
    const voice = await findVoice(part.lang);
    if (!voice && !cloudVoice) continue;
    // Longer pieces for the server voice mean fewer requests from the free limit.
    for (const piece of splitForSpeech(part.text, voice ? 220 : 350)) {
      pieces.push({ text: piece, voice });
    }
  }

  // Load server audio one piece ahead, to avoid long gaps.
  const audio = new Map<number, Promise<AudioBuffer | null>>();
  const load = (i: number) => {
    if (pieces[i] && !pieces[i].voice && !audio.has(i)) audio.set(i, fetchAudio(pieces[i].text));
    return audio.get(i);
  };

  for (let i = 0; i < pieces.length; i++) {
    if (run !== currentRun) return;
    const { text: piece, voice } = pieces[i];
    if (voice) {
      void load(i + 1);
      await speakOnDevice(piece, voice);
      continue;
    }
    const buffer = await load(i);
    if (run !== currentRun || !buffer) return;
    void load(i + 1);
    await playAudio(buffer);
  }
}
