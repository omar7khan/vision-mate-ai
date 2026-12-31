"use client";
import { useEffect } from "react";

/** Turns on public/sw.js, which shows a message when there is no internet. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    // The app works normally without it, so a failure here is not a problem for the user.
    navigator.serviceWorker?.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}
