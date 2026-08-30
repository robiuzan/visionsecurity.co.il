#!/usr/bin/env node
/**
 * Answer-block check — content-standards.md §5.
 *
 * The answer block is the unit an AI assistant or a featured snippet lifts: a
 * question-form <h2> followed by 40–60 words that answer it completely and stand
 * alone. Too short reads as thin; too long stops being extractable.
 *
 * REQUIRED on service pages, city pages, guides, solutions and /pricing/.
 * Everything else is reported for information and never fails the build.
 *
 * Run against ./out after a build:
 *   node scripts/answer-block-check.mjs
 */
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const MIN = 40;
const MAX = 60;

/** Routes that MUST carry an answer block. */
const REQUIRED =
  /^\/(services\/[^/]+|service-areas\/[^/]+|guides\/[^/]+|solutions\/[^/]+|construction|pricing)\/$/;

/** Not content routes — never audited. */
const SKIP = /^\/(404|contact\/thank-you|legal)/;

/**
 * Site chrome that ends in a question mark and would otherwise be mistaken for an
 * answer-block heading. This is the LeadCaptureSection CTA, present on every page.
 */
const CHROME_HEADINGS = ["מוכנים לשקט נפשי אמיתי?"];

const strip = (html) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#[0-9a-fA-Fx]+;/g, "")
    .replace(/\s+/g, " ")
    .trim();

const countWords = (text) => strip(text).split(/\s+/).filter(Boolean).length;

const files = execSync("find out -name index.html", { encoding: "utf8" })
  .trim()
  .split("\n")
  .filter(Boolean)
  .sort();

const rows = [];
for (const file of files) {
  const url = file.replace(/^out/, "").replace(/index\.html$/, "");
  if (SKIP.test(url)) continue;

  const html = readFileSync(file, "utf8");
  const headings = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((match) => ({
    text: strip(match[1] ?? ""),
    end: (match.index ?? 0) + match[0].length,
  }));

  const heading = headings.find(
    (h) => h.text.endsWith("?") && !CHROME_HEADINGS.includes(h.text),
  );
  const required = REQUIRED.test(url);

  if (!heading) {
    rows.push({ url, required, words: 0, verdict: "no question-form h2" });
    continue;
  }

  // Prose between that heading and the next heading of any level.
  const after = html.slice(heading.end);
  const nextHeading = after.search(/<h[1-6][\s>]/);
  const block = nextHeading === -1 ? after : after.slice(0, nextHeading);
  const firstParagraph = (block.match(/<p[^>]*>([\s\S]*?)<\/p>/) ?? [])[1] ?? "";
  const words = countWords(firstParagraph);

  let verdict = "ok";
  if (words === 0) verdict = "no prose under the heading";
  else if (words < MIN) verdict = `${words}w — under the ${MIN}-word floor`;
  else if (words > MAX) verdict = `${words}w — over the ${MAX}-word ceiling`;

  rows.push({ url, required, words, verdict });
}

const failures = rows.filter((r) => r.required && r.verdict !== "ok");
const informational = rows.filter((r) => !r.required && r.verdict !== "ok");

const requiredCount = rows.filter((r) => r.required).length;
console.log(
  `Answer blocks: ${requiredCount - failures.length}/${requiredCount} required routes pass (${MIN}–${MAX} words).`,
);

if (informational.length) {
  console.log(`\nNot required by content-standards §5, reported only:`);
  for (const row of informational) console.log(`  ${row.url} — ${row.verdict}`);
}

if (failures.length === 0) process.exit(0);

console.error(`\n✗ ${failures.length} required route(s) fail:`);
for (const row of failures) console.error(`  ${row.url} — ${row.verdict}`);
console.error(`\nSee docs/content-standards.md §5.`);
process.exit(1);
