"use client";
import { useRouter } from "next/navigation";
import { Header } from "./Header";

/** The frame of every feature screen. Back goes one step back, or home. */
export function Screen({ onBack, children }: { onBack?: () => void; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <div className="mx-auto min-h-dvh max-w-2xl">
      <Header onBack={onBack ?? (() => router.push("/"))} />
      <main className="flex flex-col gap-4 p-4">{children}</main>
    </div>
  );
}
