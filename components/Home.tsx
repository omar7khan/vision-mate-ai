"use client";
import Link from "next/link";
import { useApp } from "./AppProvider";
import { Header } from "./Header";

/** The home screen: three very large bands, one for each feature. */
export function Home() {
  const { t } = useApp();
  const h = t.homeScreen;
  const bands = [
    { href: "/find", name: h.find, hint: h.findHint, look: "bg-signal text-ink" },
    { href: "/cash", name: h.cash, hint: h.cashHint, look: "bg-leaf text-white" },
    { href: "/read", name: h.read, hint: h.readHint, look: "bg-sea text-white" },
  ];

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col">
      <Header />
      <main className="flex grow flex-col">
        <h1 className="px-4 text-3xl font-bold">{t.appName}</h1>
        <p className="px-4 pb-4 text-lg">{t.tagline}</p>
        <div aria-hidden="true" className="paving" />
        <nav aria-label={t.appName} className="flex grow flex-col">
          {bands.map((band) => (
            <Link
              key={band.href}
              href={band.href}
              className={`flex min-h-36 grow flex-col justify-center px-6 py-4 no-underline ${band.look}`}
            >
              <span className="text-5xl font-bold">{band.name}</span>
              <span className="mt-1 text-xl">{band.hint}</span>
            </Link>
          ))}
        </nav>
      </main>
      <footer className="flex flex-col gap-2 p-4 text-lg">
        <p>{h.notice}</p>
        <Link href="/help" className="inline-flex min-h-14 items-center font-bold underline">
          {t.help}
        </Link>
      </footer>
    </div>
  );
}
