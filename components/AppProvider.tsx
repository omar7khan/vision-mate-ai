"use client";
// Holds the settings (language and voice) and the one function every screen
// uses to talk to the user: say().
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { strings, type Lang, type Strings } from "@/lib/i18n";
import { speak, stopSpeaking, unlockAudio } from "@/lib/speech";

type SayOptions = {
  /** Language of the text, if it differs from the app language. */
  lang?: Lang;
  /** False for short progress messages, to save the free speech limit. */
  cloudVoice?: boolean;
};

type App = {
  lang: Lang;
  t: Strings;
  voice: boolean;
  setLang: (lang: Lang) => void;
  setVoice: (on: boolean) => void;
  say: (text: string, options?: SayOptions) => void;
};

const AppContext = createContext<App | null>(null);

export function useApp(): App {
  const app = useContext(AppContext);
  if (!app) throw new Error("useApp must be used inside AppProvider");
  return app;
}

// Settings are remembered in the browser's localStorage. Nothing else is stored.
const SETTINGS_CHANGED = "vision-mate-settings";

function readSetting(name: string): string | null {
  try {
    return localStorage.getItem(name);
  } catch {
    return null; // storage can be blocked in private windows
  }
}

function writeSetting(name: string, value: string) {
  try {
    localStorage.setItem(name, value);
  } catch {
    // The setting still works until the page is closed.
  }
  window.dispatchEvent(new CustomEvent(SETTINGS_CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener(SETTINGS_CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SETTINGS_CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getLang = (): Lang => (readSetting("lang") === "ur" ? "ur" : "en");
const getVoice = () => readSetting("voice") !== "off";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Lang>(subscribe, getLang, () => "en");
  const voice = useSyncExternalStore(subscribe, getVoice, () => true);
  const [announcement, setAnnouncement] = useState({ text: "", lang });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Urdu is read from right to left.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);

  // Browsers allow sound only after a touch or key press.
  useEffect(() => {
    const options = { capture: true };
    window.addEventListener("pointerup", unlockAudio, options);
    window.addEventListener("keydown", unlockAudio, options);
    return () => {
      window.removeEventListener("pointerup", unlockAudio, options);
      window.removeEventListener("keydown", unlockAudio, options);
    };
  }, []);

  const say = useCallback(
    (text: string, options: SayOptions = {}) => {
      const textLang = options.lang ?? lang;
      // Empty the live region first, so that repeating the same text is announced again.
      setAnnouncement({ text: "", lang: textLang });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setAnnouncement({ text, lang: textLang }), 100);
      if (voice) void speak(text, textLang, options.cloudVoice);
    },
    [lang, voice],
  );

  const app = useMemo<App>(
    () => ({
      lang,
      t: strings[lang],
      voice,
      setLang: (next) => {
        stopSpeaking();
        writeSetting("lang", next);
      },
      setVoice: (on) => {
        if (!on) stopSpeaking();
        writeSetting("voice", on ? "on" : "off");
      },
      say,
    }),
    [lang, voice, say],
  );

  return (
    <AppContext.Provider value={app}>
      {children}
      {/* Screen readers such as TalkBack and VoiceOver read this when it changes. */}
      <div role="status" aria-live="polite" lang={announcement.lang} className="sr-only start-0 top-0">
        {announcement.text}
      </div>
    </AppContext.Provider>
  );
}
