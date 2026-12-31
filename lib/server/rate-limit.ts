// Basic protection against one person using up the free limit.
// The counts live in the server's memory. Vercel can run several copies of the
// server and restarts them, so this is a simple guard, not a strict limit.
const WINDOW_MS = 60_000;
const recent = new Map<string, number[]>();

/** Returns true if this visitor may make another request now. */
export function allowRequest(visitor: string, limit: number, now = Date.now()): boolean {
  // Forget visitors who have been quiet, so memory does not grow forever.
  for (const [key, times] of recent) {
    if (times.every((time) => now - time >= WINDOW_MS)) recent.delete(key);
  }
  const times = (recent.get(visitor) ?? []).filter((time) => now - time < WINDOW_MS);
  if (times.length >= limit) return false;
  recent.set(visitor, [...times, now]);
  return true;
}
