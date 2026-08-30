#!/usr/bin/env node
/**
 * FAQ duplication check — schema-graph.md §4.
 *
 * Marking up the same Q&A on two URLs is a structured-data guidelines problem: it
 * asks Google to treat one answer as belonging to two pages. This scans every
 * FAQPage node in the built export and reports questions that appear on more than
 * one URL.
 *
 * Run against ./out after a build:
 *   node scripts/faq-duplication-check.mjs
 *
 * Exit 0 when clean or when every overlap is in ACCEPTED below; exit 1 otherwise.
 *
 * ACCEPTED exists because not every overlap is worth fixing by deleting content.
 * A pair lands here only with a recorded reason and a route to resolution — never
 * to silence a finding. See schema-graph.md §4.
 */
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

/** Question text that is knowingly on two URLs, with the reason and the fix. */
const ACCEPTED = [
  {
    question: "מאיזה מרחק אפשר לצפות במצלמות?",
    urls: ["/faq/", "/services/cctv/"],
    why: "The /services/cctv/ answer is strictly better (it names the internet-connection caveat). Removing it from /faq/ would drop that page to ~220 unique words. Resolution: replace it on /faq/ with a genuinely general question — a copywriting task, roadmap Sprint 2.",
  },
  {
    question: "חוטי או אלחוטי — מה עדיף?",
    urls: ["/faq/", "/services/alarm-systems/"],
    why: "Same shape — the service page distinguishes new-build from existing property. Same resolution.",
  },
];

const files = execSync(`grep -rl '"@type":"FAQPage"' out --include=index.html`, {
  encoding: "utf8",
})
  .trim()
  .split("\n")
  .filter(Boolean);

/** Every FAQPage question on a page, by URL path. */
const pages = files.map((file) => {
  const html = readFileSync(file, "utf8");
  const scripts = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) ?? [];
  const questions = scripts
    .map((s) => JSON.parse(s.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "")))
    .filter((node) => node["@type"] === "FAQPage")
    .flatMap((node) => node.mainEntity.map((entry) => entry.name));
  return { url: file.replace(/^out/, "").replace(/index\.html$/, ""), questions };
});

const accepted = (question, a, b) =>
  ACCEPTED.some((row) => row.question === question && row.urls.includes(a) && row.urls.includes(b));

const unexpected = [];
for (let i = 0; i < pages.length; i++) {
  for (let j = i + 1; j < pages.length; j++) {
    const a = pages[i];
    const b = pages[j];
    if (!a || !b) continue;
    for (const question of a.questions.filter((q) => b.questions.includes(q))) {
      if (!accepted(question, a.url, b.url)) unexpected.push({ question, a: a.url, b: b.url });
    }
  }
}

console.log(`Scanned ${pages.length} FAQPage nodes.`);
if (unexpected.length === 0) {
  console.log(`✓ No unexpected FAQ duplication (${ACCEPTED.length} accepted overlap(s) on file).`);
  process.exit(0);
}
console.error(`✗ ${unexpected.length} FAQ question(s) marked up on two URLs:\n`);
for (const row of unexpected) {
  console.error(`  "${row.question}"`);
  console.error(`      ${row.a}  <->  ${row.b}`);
}
console.error(`\nOne URL must own each question — see docs/schema-graph.md §4.`);
process.exit(1);
