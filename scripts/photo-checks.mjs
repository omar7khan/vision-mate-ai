// Compares what the app observed with what a test case expected.
// Used by scripts/test-photos.mjs. Returns a list of differences; empty means pass.

/** Makes text easy to compare: English digits, no commas, small letters. */
export function normalise(text) {
  return String(text)
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/(\d)[,،٬](?=\d)/g, "$1")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

const has = (text, part) => normalise(text).includes(normalise(part));

export function compare(expect, seen, lang) {
  const problems = [];
  const same = (name) => {
    if (name in expect && expect[name] !== seen[name]) {
      problems.push(`${name}: expected ${expect[name]}, got ${seen[name]}`);
    }
  };
  for (const name of ["found", "place", "count", "total", "unclear", "medicine", "not_in_text", "warns"]) {
    same(name);
  }
  // For very hard photos: not finding the item is fine, but a wrong place is not.
  if (expect.place_if_found && seen.place && seen.place !== expect.place_if_found) {
    problems.push(`place: expected ${expect.place_if_found} or not found, got ${seen.place}`);
  }
  if ("min_unclear" in expect && !(seen.unclear >= expect.min_unclear)) {
    problems.push(`unclear: expected at least ${expect.min_unclear}, got ${seen.unclear}`);
  }
  if (expect.comparison && !has(seen.comparison ?? "", expect.comparison)) {
    problems.push(`comparison: expected ${expect.comparison}, got ${seen.comparison}`);
  }
  for (const part of expect.text_has ?? []) {
    if (!has(seen.full_text ?? "", part)) problems.push(`the text does not contain "${part}"`);
  }
  for (const part of expect.answer_has ?? []) {
    if (!has(seen.answer ?? "", part)) problems.push(`the answer does not contain "${part}"`);
  }
  // Every sentence spoken in Urdu mode must be in Urdu script.
  if (lang === "ur") {
    for (const text of [seen.spoken, seen.answer].filter(Boolean)) {
      if (!/[\u0600-\u06FF]/.test(text)) problems.push(`not in Urdu script: "${text}"`);
    }
  }
  return problems;
}
