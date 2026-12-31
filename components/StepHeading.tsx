"use client";
import { useEffect, useRef } from "react";

/**
 * The title of a step. It takes keyboard and screen reader focus when the step
 * opens, so a blind user always starts at the top of the new content.
 */
export function StepHeading({ children }: { children: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold shadow-none! outline-none">
      {children}
    </h1>
  );
}
