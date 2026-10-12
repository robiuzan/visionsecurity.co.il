#!/usr/bin/env node
/**
 * CSP hashes for the fleet live-kit's two inline <head> scripts (components/live/Live.tsx).
 *
 * public/_headers ships a hash-based script-src — no 'unsafe-inline', one 'sha256-…' per inline
 * script this site writes (docs/ux-cro-security.md §9). The live kit adds two: #live-calm (the
 * calm / no-card marks) and #live-head (the compiled schedule). Both change whenever a register,
 * the calendar or live.config.mjs changes — a new updates-strip item moves #live-calm — so a hash
 * pasted by hand would go stale on the next weekly update. The build keeps them instead:
 *
 *   node scripts/csp-live-hashes.mjs          npm prebuild: write the two current hashes into
 *                                             public/_headers' script-src, replacing the ones the
 *                                             marker comment at the end of that file says were
 *                                             written last time. The GTM hash stays FIRST — the CI
 *                                             step "CSP hash matches the inline GTM script" reads
 *                                             the first hash in the file.
 *   node scripts/csp-live-hashes.mjs --check  npm postbuild: every exported page's inline
 *                                             #gtm-init, #live-calm and #live-head script has its
 *                                             hash in out/_headers. Exit 1 otherwise.
 *
 * A pure function of the registers: an unchanged register rewrites nothing. The live scripts are
 * site-owned here (not in scripts/live/, which holds the byte-locked kit copies).
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { calmScript, headScript, newestUpdate } from "../lib/live/render.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MARK = "# live-kit script hashes, kept by scripts/csp-live-hashes.mjs — never edit by hand:";
const IDS = ["gtm-init", "live-calm", "live-head"];
// [^\r\n]: a CRLF checkout keeps its line endings — the \r is never captured, so never dropped.
const CSP_LINE = /^([ \t]*Content-Security-Policy(?:-Report-Only)?:[ \t]*)([^\r\n]*)/m;

const sha = (text) => `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The policy's directives, and the index of script-src among them. */
function parsePolicy(headers, where) {
  const m = CSP_LINE.exec(headers);
  if (!m) throw new Error(`${where}: no Content-Security-Policy(-Report-Only) line`);
  const directives = m[2].split(";").map((d) => d.trim());
  const at = directives.findIndex((d) => /^script-src\s/.test(d));
  if (at < 0) throw new Error(`${where}: the policy has no script-src directive`);
  return { m, directives, at };
}

if (process.argv.includes("--check")) {
  const OUT = join(ROOT, "out");
  const { directives, at } = parsePolicy(
    readFileSync(join(OUT, "_headers"), "utf8"),
    "out/_headers",
  );
  const allowed = new Set(directives[at].split(/\s+/));
  const pages = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (name === "_next") continue;
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith(".html")) pages.push(p);
    }
  };
  walk(OUT);
  const problems = new Set();
  let checked = 0;
  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    if (!html.includes("self.__next_f")) continue; // a static file copied from public/, not a page
    checked += 1;
    for (const id of IDS) {
      const s = new RegExp(`<script id="${id}"[^>]*>([\\s\\S]*?)</script>`).exec(html);
      if (s && !allowed.has(sha(s[1])))
        problems.add(
          `#${id} on ${relative(OUT, file).split(sep).join("/")} hashes to ${sha(s[1])}, which out/_headers script-src does not list`,
        );
    }
  }
  if (problems.size) {
    console.error(`\ncsp-live-hashes: ${problems.size} inline script(s) not covered by the CSP:`);
    for (const p of [...problems].slice(0, 20)) console.error(`  ! ${p}`);
    console.error(
      "  Rebuild (prebuild syncs the live hashes). For #gtm-init, recompute the GTM hash by hand — see public/_headers.",
    );
    process.exit(1);
  }
  console.log(
    `csp-live-hashes: ${checked} page(s) — every inline #gtm-init / #live-calm / #live-head script is hashed in out/_headers ✅`,
  );
} else {
  const cfg = (await import(pathToFileURL(join(ROOT, "live.config.mjs")).href)).default;
  const dir = join(ROOT, cfg.dir ?? "content/live");
  const load = async (f) => (existsSync(f) ? (await import(pathToFileURL(f).href)).default : null);
  const campaigns = await load(join(dir, "_campaigns.mjs"));
  const updates = await load(join(dir, "_updates.mjs"));
  const calendar = JSON.parse(readFileSync(join(dir, "_calendar.json"), "utf8"));
  // Exactly the strings components/live/Live.tsx prints (check-live-out.mjs demands them verbatim).
  const want = [
    sha(
      calmScript({
        calm: cfg.calm ?? [],
        noDialog: cfg.noDialog ?? [],
        campaigns,
        newest: newestUpdate(updates),
      }),
    ),
    sha(headScript({ campaigns, calendar })),
  ];

  const FILE = join(ROOT, "public", "_headers");
  const before = readFileSync(FILE, "utf8");
  const markRe = new RegExp(`^${escapeRe(MARK)}([^\\r\\n]*)`, "m");
  const eol = before.includes("\r\n") ? "\r\n" : "\n";
  const old = (markRe.exec(before)?.[1] ?? "").trim().split(/\s+/).filter(Boolean);
  const { m, directives, at } = parsePolicy(before, "public/_headers");
  const tokens = directives[at].split(/\s+/).filter((t) => !old.includes(t));
  for (const t of want) if (!tokens.includes(t)) tokens.push(t);
  directives[at] = tokens.join(" ");
  let after = before.replace(CSP_LINE, () => m[1] + directives.join("; "));
  const mark = `${MARK} ${want.join(" ")}`;
  after = markRe.test(after)
    ? after.replace(markRe, () => mark)
    : `${after.replace(/\s*$/, "")}${eol}${eol}${mark}${eol}`;
  if (after === before) {
    console.log("csp-live-hashes: public/_headers already lists the current live script hashes ✅");
  } else {
    writeFileSync(FILE, after);
    console.log(
      "csp-live-hashes: updated the live script hashes in public/_headers — commit it with the register change",
    );
  }
}
