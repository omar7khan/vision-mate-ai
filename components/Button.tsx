import type { ButtonHTMLAttributes } from "react";

const STYLES = {
  // Black on yellow is the strongest contrast pair, so it marks the main action.
  main: "bg-signal text-ink border-ink text-2xl font-bold min-h-20",
  plain: "bg-white text-ink border-ink text-xl font-bold min-h-16",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { look?: keyof typeof STYLES };

export function Button({ look = "plain", className = "", ...props }: Props) {
  return (
    <button
      type="button"
      className={`w-full rounded-xl border-3 px-5 py-3 disabled:opacity-60 ${STYLES[look]} ${className}`}
      {...props}
    />
  );
}
