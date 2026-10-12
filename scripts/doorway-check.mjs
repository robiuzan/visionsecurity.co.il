#!/usr/bin/env node
/**
 * Doorway-page check — content-standards.md §2.
 *
 * The test, stated there:
 *
 *   > Take the page. Replace the city name with a different city name. Is it now a
 *   > correct, publishable page for that other city? If yes, it is a doorway page.
 *
 * This runs that test mechanically. Every city name is removed from every city page,
 * then the remaining text is compared pairwise. Two pages that are still nearly
 * identical once the names are gone differ ONLY by the name — which is the definition
 * of a doorway page.
 *
 * This is not hypothetical here. Before the 2026-08-17 rebuild the ten pages produced
 * exactly two word counts — 434 for one-word city names, 441 for two-word names — and
 * nothing else differed between them.
 *
 * Run against ./out after a build:
 *   node scripts/doorway-check.mjs
 */
import { readFileSync } from "node:fs";

/**
 * City slug/name pairs, read out of the TypeScript source as text.
 *
 * Deliberately NOT `import { cities } from "../data/cities.ts"` — CI runs Node 20,
 * which cannot load a .ts module. Same reason the other scripts in here parse rather
 * than import.
 */
function readCities() {
  const source = readFileSync("data/cities.ts", "utf8");
  const pattern = /slug:\s*"([^"]+)",\s*\n\s*name:\s*"([^"]+)"/g;
  const found = [...source.matchAll(pattern)].map((m) => ({ slug: m[1], name: m[2] }));
  if (found.length === 0) {
    console.error("✗ Could not parse any city from data/cities.ts — the shape changed.");
    process.exit(1);
  }
  return found;
}

const cities = readCities();

/** Above this Jaccard similarity, two pages are the same page wearing a different name. */
const THRESHOLD = 0.85;

/** Hebrew single-letter prefixes that attach directly to a proper noun (ב/ל/מ/ה/ו + city). */
const PREFIXES = ["ב", "ל", "מ", "ה", "ו", "כ", "ש"];

/**
 * The fleet live-kit's announcement bar and seasonal card (components/live/Live.tsx) are on every
 * page, word for word — sitewide chrome added after this check's baseline. Left in, they add the
 * same ~80 words to every city page and lift every pair's overlap (56% → 61% on 2026-10-11) without
 * saying anything about a city. Stripped, the measure is what it was before they existed.
 */
const stripLiveChrome = (html) =>
  html
    .replace(/<div class="live-topbar"[\s\S]*?<\/div><\/div>/g, " ")
    .replace(/<div class="live-dialogs"[\s\S]*?<\/dialog><\/div>/g, " ");

const textOf = (file) =>
  stripLiveChrome(readFileSync(file, "utf8"))
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#[0-9a-fA-Fx]+;/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Strip every city name — bare and prefixed — so only the non-local text remains. */
function removeCityNames(text) {
  let out = text;
  for (const { name } of cities) {
    for (const prefix of PREFIXES) out = out.split(prefix + name).join(" <CITY> ");
    out = out.split(name).join(" <CITY> ");
  }
  return out;
}

const pages = cities.map((city) => {
  const text = removeCityNames(textOf(`out/service-areas/${city.slug}/index.html`));
  const tokens = text.split(/\s+/).filter(Boolean);
  return { slug: city.slug, words: tokens.length, vocab: new Set(tokens) };
});

const similarity = (a, b) => {
  const shared = [...a.vocab].filter((t) => b.vocab.has(t)).length;
  return shared / new Set([...a.vocab, ...b.vocab]).size;
};

const failures = [];
for (let i = 0; i < pages.length; i++) {
  for (let j = i + 1; j < pages.length; j++) {
    const a = pages[i];
    const b = pages[j];
    if (!a || !b) continue;
    const score = similarity(a, b);
    if (score > THRESHOLD) failures.push({ a: a.slug, b: b.slug, score });
  }
}

const counts = pages.map((p) => p.words);
console.log(
  `Doorway check: ${pages.length} city pages, ${Math.min(...counts)}–${Math.max(...counts)} words after name removal.`,
);

if (failures.length === 0) {
  console.log(`✓ No pair exceeds ${THRESHOLD * 100}% vocabulary overlap — each page says something local.`);
  process.exit(0);
}

console.error(`\n✗ ${failures.length} city page pair(s) are near-identical once the city name is removed:`);
for (const f of failures) {
  console.error(`  ${(f.score * 100).toFixed(0)}%  /service-areas/${f.a}/  <->  /service-areas/${f.b}/`);
}
console.error(
  `\nA page a find-and-replace could regenerate is a doorway page. See docs/content-standards.md §2 —` +
    ` it lists the six kinds of local substance that make a city page real.`,
);
process.exit(1);
