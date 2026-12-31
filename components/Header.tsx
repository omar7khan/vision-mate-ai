"use client";
import { strings } from "@/lib/i18n";
import { useApp } from "./AppProvider";

const control =
  "min-h-14 min-w-14 rounded-xl border-3 border-ink bg-white px-4 text-lg font-bold text-ink";

/** The bar at the top of each screen: Back, language and voice. */
export function Header({ onBack }: { onBack?: () => void }) {
  const { lang, t, voice, setLang, setVoice } = useApp();
  const other = lang === "en" ? "ur" : "en";

  return (
    <header className="flex flex-wrap items-center gap-2 p-3">
      {onBack && (
        <button type="button" className={control} onClick={onBack}>
          <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
            ←
          </span>{" "}
          {t.back}
        </button>
      )}
      <div className="ms-auto flex gap-2">
        <button
          type="button"
          className={`${control} ${other === "ur" ? "font-urdu" : "font-latin"}`}
          lang={other}
          onClick={() => setLang(other)}
        >
          {strings[lang].otherLanguage}
        </button>
        <button type="button" className={control} onClick={() => setVoice(!voice)}>
          {voice ? t.voiceOn : t.voiceOff}
        </button>
      </div>
    </header>
  );
}
