#!/usr/bin/env node
/**
 * Pre-flight RTL guard (repo-wide).
 * Scans app/, components/, content/ for BANNED physical directional Tailwind
 * utilities. The site is Hebrew RTL — logical utilities are mandatory.
 *
 * Usage: node scripts/preflight-rtl-check.mjs   (exit 1 on violations)
 * Wired into: npm run preflight  +  .githooks/pre-commit
 */
import { readdir, readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const SCAN_DIRS = ["app", "components", "content"];
const SCAN_EXT = new Set([".tsx", ".jsx", ".ts", ".css", ".mdx"]);

/** [regex, human-readable rule] — each ban includes the logical replacement. */
export const BANNED = [
  [/\b[mp][lr]-/g, "use ms-/me-/ps-/pe- instead of ml-/mr-/pl-/pr-"],
  [/\b(?:left|right)-/g, "use start-/end- instead of left-/right-"],
  [/\btext-(?:left|right)\b/g, "use text-start/text-end instead of text-left/text-right"],
  [/\brounded-[lr](?:-|\b)/g, "use rounded-s-/rounded-e- instead of rounded-l-/rounded-r-"],
  [/\bborder-[lr](?:-|\b)/g, "use border-s-/border-e- instead of border-l-/border-r-"],
];

export function findViolations(content) {
  const out = [];
  const lines = content.split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const [re, msg] of BANNED) {
      re.lastIndex = 0;
      const m = re.exec(line);
      if (m) {
        out.push({ line: i + 1, token: m[0], msg });
      }
    }
  });
  return out;
}

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return; // dir may not exist yet
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(full);
    } else if (SCAN_EXT.has(extname(entry.name))) {
      yield full;
    }
  }
}

async function main() {
  let total = 0;
  for (const dir of SCAN_DIRS) {
    for await (const file of walk(dir)) {
      const content = await readFile(file, "utf8");
      const violations = findViolations(content);
      for (const v of violations) {
        total += 1;
        console.error(`  ✖ ${file}:${v.line}  "${v.token}"  →  ${v.msg}`);
      }
    }
  }

  if (total > 0) {
    console.error(`\n✖ RTL pre-flight failed: ${total} physical-direction violation(s).`);
    console.error("  This site is RTL — use Tailwind LOGICAL utilities (see CLAUDE.md).\n");
    process.exit(1);
  }
  console.log("✓ RTL pre-flight passed (no physical-direction utilities).");
}

main().catch((err) => {
  console.error("preflight-rtl-check crashed:", err);
  process.exit(1);
});
