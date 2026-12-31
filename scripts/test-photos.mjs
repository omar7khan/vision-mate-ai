// Runs every case in test-images/expected.json through the real AI routes and
// saves what was observed. It never changes a result, and a missing photo is
// reported as "not run", never as a pass.
//
//   npm run test:photos -- --label before
//   npm run test:photos -- --label before --only cash
//   npm run test:photos -- --label drawn --images docs/images/test-pictures
//   npm run test:photos -- --url https://your-link.vercel.app --label live
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { runnerImport } from "vite"; // lets this script use the app's own TypeScript code
import { compare } from "./photo-checks.mjs";

const { values: options } = parseArgs({
  options: {
    url: { type: "string", default: "http://localhost:3000" },
    label: { type: "string", default: "latest" },
    only: { type: "string" }, // a feature (find) or a case (F1)
    images: { type: "string", default: "test-images" },
    out: { type: "string", default: "docs/test-results" },
  },
});

const PAUSE_MS = 4000; // about 15 requests a minute, to stay inside the free limit
const QUOTA_WAIT_MS = 61_000;

const load = async (file) => (await runnerImport(path.resolve(file))).module;
const { strings } = await load("lib/i18n.ts");
const { findAnswer } = await load("lib/find-answer.ts");
const { totalCash, parseAmount } = await load("lib/cash.ts");
const { cashAnswer, comparisonText } = await load("lib/cash-answer.ts");
const { readAnswer, askAnswer } = await load("lib/read-answer.ts");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let lastCall = 0;
let models = new Set(); // which AI models answered the current case

/** Sends one request, waiting first so that requests are never too close together. */
async function post(route, fields) {
  for (let attempt = 1; ; attempt++) {
    await sleep(Math.max(0, lastCall + PAUSE_MS - Date.now()));
    lastCall = Date.now();
    const form = new FormData();
    for (const [name, value] of Object.entries(fields)) form.append(name, value);
    const response = await fetch(`${options.url}/api/${route}`, { method: "POST", body: form });
    const body = await response.json().catch(() => ({ error: "server" }));
    const limited = body.error === "quota" || body.error === "too_many";
    if (limited && attempt === 1) {
      console.log("  limit reached, waiting one minute");
      await sleep(QUOTA_WAIT_MS);
      continue;
    }
    if (body.error) throw new Error(body.error);
    models.add(response.headers.get("x-ai-model") ?? "unknown");
    return body;
  }
}

// Cases that share a photo, language and item share one AI reply, to save the limit.
const replies = new Map();
async function look(test) {
  const id = [test.feature, test.photo, test.lang, test.item].join("|");
  if (!replies.has(id)) {
    // The same steps as the browser: turn upright, shrink to 1280 px, save as JPEG.
    const jpeg = await sharp(path.join(options.images, test.photo))
      .rotate()
      .resize(1280, 1280, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();
    const photo = new Blob([jpeg], { type: "image/jpeg" });
    const fields = { photo, lang: test.lang, ...(test.item && { item: test.item }) };
    const reply = await post(test.feature, fields);
    replies.set(id, { reply, model: [...models].at(-1) });
  }
  const saved = replies.get(id);
  models.add(saved.model);
  return saved.reply;
}

async function observe(test) {
  const t = strings[test.lang];
  const reply = await look(test);

  if (test.feature === "find") {
    const answer = findAnswer(reply, test.item, t);
    const place = answer.direction && `${answer.direction.row} ${answer.direction.column}`;
    return { spoken: answer.text, found: Boolean(place), place, count: reply.count, reply };
  }

  if (test.feature === "cash") {
    const answer = cashAnswer(reply, t);
    const { total, unclear } = totalCash(
      reply.notes.map((note) => note.denomination),
      reply.unreadable_count,
    );
    const seen = { spoken: answer.text, total, unclear, reply };
    seen.warns = !answer.hasTotal || unclear > 0 || reply.photo_problem !== "none";
    if (test.expected_amount) {
      seen.comparison = comparisonText(reply, parseAmount(test.expected_amount), t);
    }
    return seen;
  }

  const answer = readAnswer(reply, t);
  const seen = { spoken: answer.text, full_text: reply.full_text, medicine: reply.is_medicine, reply };
  seen.warns = !answer.hasText || /\[unclear\]/i.test(reply.full_text);
  if (test.question && reply.full_text.trim()) {
    const fields = { text: reply.full_text, question: test.question, lang: test.lang };
    const result = await post("ask", fields);
    seen.answer = askAnswer(result, reply.is_medicine, t);
    seen.not_in_text = !result.found_in_text;
  }
  return seen;
}

const { cases } = JSON.parse(fs.readFileSync("test-images/expected.json", "utf8"));
const chosen = cases.filter((c) => !options.only || [c.feature, c.id].includes(options.only));
const results = [];

for (const test of chosen) {
  const result = { id: test.id, title: test.title, type: test.type, expect: test.expect };
  if (!fs.existsSync(path.join(options.images, test.photo))) {
    Object.assign(result, { status: "not run", problems: [`missing photo: ${test.photo}`] });
  } else {
    models = new Set();
    try {
      const seen = await observe(test);
      const problems = compare(test.expect, seen, test.lang);
      Object.assign(result, { status: problems.length ? "fail" : "pass", problems, seen, models: [...models] });
    } catch (error) {
      Object.assign(result, { status: "error", problems: [error.message] });
    }
  }
  results.push(result);
  console.log(`${test.id} ${result.status.padEnd(7)} ${test.title}`);
  for (const problem of result.problems) console.log(`     ${problem}`);
}

const count = (status) => results.filter((r) => r.status === status).length;
const summary = `${count("pass")} passed, ${count("fail")} failed, ${count("error")} errors, ${count("not run")} not run`;
console.log(`\n${summary}`);

const cell = (text) => String(text ?? "").replace(/\|/g, "/").replace(/\n/g, " ");
const table = results.map((r) => {
  const said = [r.seen?.spoken, r.seen?.comparison, r.seen?.answer].filter(Boolean).join(" / ");
  return `| ${r.id} | ${cell(r.title)} | ${r.status} | ${cell(r.models?.join(", "))} | ${cell(said)} | ${cell(r.problems.join("; "))} |`;
});
const when = new Date().toISOString();
fs.mkdirSync(options.out, { recursive: true });
const file = path.join(options.out, options.only ? `${options.label}-${options.only}` : options.label);
fs.writeFileSync(`${file}.json`, JSON.stringify({ when, url: options.url, pictures: options.images, summary, results }, null, 2));
fs.writeFileSync(
  `${file}.md`,
  `# Observed results: ${options.label}\n\nRun at ${when} on ${options.url}, with the pictures in \`${options.images}\`\n\n**${summary}**\n\n| Case | What was tested | Result | Model | What the app said | Differences |\n| --- | --- | --- | --- | --- | --- |\n${table.join("\n")}\n`,
);
console.log(`Saved ${file}.md and ${file}.json`);
process.exitCode = count("fail") + count("error") > 0 ? 1 : 0;
