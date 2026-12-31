// Safety check to run before every push: npm run check:secrets
// It looks at files saved in Git, and at Git history, for three things:
//   1. environment files such as .env.local
//   2. text that looks like an API key
//   3. photos outside the folders meant to be public
// It never opens .env.local and never prints a key it finds.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

// Google keys start with "AIza" (standard keys) or "AQ." (newer authorization keys).
const KEY_PATTERN = "AIza[0-9A-Za-z_-]{30,}|AQ\\.[0-9A-Za-z_-]{30,}";

const PHOTO = /\.(jpe?g|png|webp|heic|heif|gif|bmp|tiff?)$/i;
const PUBLIC_PHOTO_FOLDERS = ["public/samples/", "public/icons/", "docs/images/"];

export function looksLikeKey(text) {
  return new RegExp(KEY_PATTERN).test(text);
}

/** Returns a reason if this file path must not be in Git, otherwise null. */
export function pathProblem(path) {
  const name = path.split("/").pop();
  if (name.startsWith(".env") && name !== ".env.example") return "environment file";
  if (PHOTO.test(name) && !PUBLIC_PHOTO_FOLDERS.some((folder) => path.startsWith(folder))) {
    return "photo outside the public folders";
  }
  return null;
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
}

function lines(text) {
  return [...new Set(text.split("\n").map((line) => line.trim()).filter(Boolean))];
}

function main() {
  const problems = [];

  // Every path that is staged now or was ever committed on any branch.
  const paths = lines(
    git("-c", "core.quotePath=false", "ls-files") +
      git("-c", "core.quotePath=false", "log", "--all", "--name-only", "--format="),
  );
  for (const path of paths) {
    const reason = pathProblem(path);
    if (reason) problems.push(`${path}: ${reason}`);
  }

  // Key-like text in the files that are staged now.
  try {
    const found = git("grep", "--cached", "-l", "-I", "-E", KEY_PATTERN);
    for (const path of lines(found)) problems.push(`${path}: text that looks like an API key`);
  } catch (error) {
    if (error.status !== 1) throw error; // git grep exits with 1 when nothing matches
  }

  // Commits that ever added or removed key-like text.
  const commits = lines(git("log", "--all", "--format=%h", "-E", `-G${KEY_PATTERN}`));
  for (const commit of commits) problems.push(`commit ${commit}: text that looks like an API key`);

  if (problems.length > 0) {
    console.error("STOP. Do not push. Problems found:");
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exit(1);
  }
  console.log(`Safe to push: checked ${paths.length} file paths and the full Git history.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
