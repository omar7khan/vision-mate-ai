// Turns docs/DOCUMENTATION.md into a print-ready A4 PDF: npm run docs:pdf
// Chrome does the printing, so Google Chrome must be installed.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { marked } from "marked";

const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUTPUT = path.resolve("docs/Vision-Mate-AI-Documentation.pdf");

// PDF pages cannot run Mermaid, so the flowchart is replaced by its exported image.
const markdown = fs
  .readFileSync("docs/DOCUMENTATION.md", "utf8")
  .replace(/```mermaid[\s\S]*?```/, '<img class="flowchart" src="images/flowchart.png" alt="Application flowchart">');

const css = `
  @page { size: A4; margin: 20mm 22mm 20mm; @bottom-center { content: counter(page); font: 12pt "Times New Roman"; } }
  @page :first { @bottom-center { content: ""; } }
  * { font-family: "Times New Roman", serif; box-sizing: border-box; }
  body { font-size: 12pt; line-height: 1.28; margin: 0; color: #000; }
  h1, h2, h3, h4 { font-size: 14pt; line-height: 1.3; margin: 16pt 0 6pt; break-after: avoid; }
  h3 { font-style: italic; }
  h4 { font-weight: normal; font-style: italic; }
  p, ul, ol { margin: 0 0 8pt; }
  p { orphans: 3; widows: 3; }
  table { width: 100%; border-collapse: collapse; margin: 6pt 0 12pt; line-height: 1.25; }
  th, td { border: 1px solid #555; padding: 4pt 5pt; text-align: left; vertical-align: top; }
  th:last-child, td:last-child, th:first-child, td:first-child { overflow-wrap: normal; }
  th { background: #e8e8e8; }
  tr, figure { break-inside: avoid; }
  thead { display: table-header-group; }
  /* Without this, one long line makes Chrome shrink every page. */
  pre, code, td { overflow-wrap: anywhere; }
  pre { white-space: pre-wrap; border: 1px solid #999; padding: 7pt; margin: 0 0 10pt; line-height: 1.25; }
  a { color: #000; text-decoration: none; }
  img { max-width: 100%; }
  .flowchart { display: block; margin: 0 auto; max-height: 230mm; }
  .cover { height: 245mm; display: flex; flex-direction: column; justify-content: center; text-align: center; }
  .cover .name { font-size: 28pt; font-weight: bold; margin: 0 0 6pt; }
  .page { break-before: page; }
  .shots { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10pt 14pt; }
  .shots figure { margin: 0; text-align: center; }
  .shots img { height: 92mm; border: 1px solid #555; }
`;

const base = pathToFileURL(path.resolve("docs") + path.sep).href;
const page = `<!doctype html><html lang="en"><meta charset="utf-8"><base href="${base}"><title>Vision Mate AI: Project Documentation</title><style>${css}</style><body>${marked.parse(markdown)}</body></html>`;

const folder = fs.mkdtempSync(path.join(os.tmpdir(), "vision-mate-pdf-"));
const html = path.join(folder, "documentation.html");
fs.writeFileSync(html, page);
execFileSync(CHROME, [
  "--headless=new",
  `--user-data-dir=${path.join(folder, "profile")}`,
  "--no-pdf-header-footer",
  `--print-to-pdf=${OUTPUT}`,
  pathToFileURL(html).href,
], { stdio: "ignore", timeout: 60_000 });
fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log(`Saved ${OUTPUT}`);
