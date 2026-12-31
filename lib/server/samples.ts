import "server-only";
import fs from "node:fs";
import path from "node:path";

/** Address of a feature's sample photo, or undefined until the file is added. */
export function samplePhoto(feature: "find" | "cash" | "read"): string | undefined {
  const file = path.join(process.cwd(), "public", "samples", `${feature}.jpg`);
  return fs.existsSync(file) ? `/samples/${feature}.jpg` : undefined;
}
