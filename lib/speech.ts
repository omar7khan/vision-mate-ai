// Speaks text aloud in the browser.
// 1. Use the phone's own voice if it has one for the language.
// 2. Otherwise ask our server for audio (many phones have no Urdu voice).
// 3. If both fail, stay silent: the text is on screen and in the live region.
import { splitForSpeech } from "./speech-text";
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

async function fetchAudio(text: string): Promise<AudioBuffer | null> {
  try {
    const response = await fetch("/api/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!response.ok || !audioContext) return null;
    return await audioContext.decodeAudioData(await response.arrayBuffer());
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
 * Set cloudVoice to false for short progress messages, to save the free limit.
 */
export async function speak(text: string, lang: Lang, cloudVoice = true) {
  stopSpeaking();
  const run = currentRun;
  const voice = await findVoice(lang);
  if (run !== currentRun) return;

  const pieces = splitForSpeech(text);
  if (voice) {
    for (const piece of pieces) {
      if (run !== currentRun) return;
      await speakOnDevice(piece, voice);
    }
    return;
  }
  if (!cloudVoice) return;

  // Load the next piece while the current one plays, to avoid long gaps.
  let next = pieces.length > 0 ? fetchAudio(pieces[0]) : null;
  for (let i = 0; i < pieces.length; i++) {
    const audio = await next;
    if (run !== currentRun || !audio) return;
    next = i + 1 < pieces.length ? fetchAudio(pieces[i + 1]) : null;
    await playAudio(audio);
  }
}
