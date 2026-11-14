#!/usr/bin/env node
/**
 * Link-graph check — docs/seo-geo-aeo-strategy.md §2 ("zero orphans, asserted in the build gate").
 *
 * The strategy doc promised this assertion from 2026-08-17, but nothing ran it. Two defects
 * shipped in the gap and were only found by the 2026-11-14 audit: every header and footer
 * linked the flagship's canonicalised /services/ twin instead of /construction/, and the six
 * /solutions/ pages linked none of their siblings. This script reads the built export and fails
 * on the shape of the graph, so the next such gap fails the build instead of waiting for an audit.
 *
 * Run against ./out after a build (postbuild runs it):
 *   node scripts/link-graph-check.mjs
 *
 * What it asserts, over every out/**\/index.html:
 *   1. Every internal link resolves to a canonical URL: it is written root-relative, the route
 *      exists, ends in "/", is not a redirect source in out/_redirects, and is a page whose
 *      canonical is itself (a page with no canonical fails too). A relative href resolves
 *      against the page it sits on: "services/cctv/" works on / and 404s on /about/.
 *   2. No orphans: every indexable page (no robots noindex, self-canonical) is linked from at
 *      least one other indexable page.
 *   3. Every cluster page (the service pages incl. /construction/, the city pages, the solution
 *      pages, the guides) is linked from the visible content of at least MIN_CONTENT_SOURCES
 *      other indexable pages, and links at least MIN_SIBLINGS of its own cluster in its content.
 *   4. No cluster page leaves assertion 3 unseen. Assertion 3 counts indexable pages only, so
 *      without this a cluster page that is noindexed or loses its canonical, or a rename that
 *      empties a cluster, would pass it with nothing checked. Every emitted page that matches a
 *      cluster is indexable, or is a twin whose canonical is a page of the same cluster (the
 *      flagship's /services/construction-guidance/ → /construction/), and every cluster keeps
 *      at least one indexable page.
 *
 * "Content" means inside <main>, outside the breadcrumb trail and outside the live-kit updates
 * strip (which hides itself 45 days after its newest item — CLAUDE.md §14). Header, footer and
 * the live bar count for orphan-hood only: a link every page carries says nothing about topic.
 *
 * Exit 0 when the graph holds; exit 1 with the list of breaches otherwise.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";
const ORIGIN = "https://visionsecurity.co.il";

/** A cluster page needs this many distinct content links from other indexable pages. */
const MIN_CONTENT_SOURCES = 4;
/** …and must link at least this many of its own siblings from its content. */
const MIN_SIBLINGS = 2;

/** The clusters whose pages are spokes (strategy §2). The hub pages themselves are not members. */
const CLUSTERS = {
  services: (route) => route === "/construction/" || /^\/services\/[^/]+\/$/.test(route),
  cities: (route) => /^\/service-areas\/[^/]+\/$/.test(route),
  solutions: (route) => /^\/solutions\/[^/]+\/$/.test(route),
  guides: (route) => /^\/guides\/[^/]+\/$/.test(route),
};

const SKIP_DIRS = new Set(["_next", "images", "assets", "icons", "brand"]);

function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (!SKIP_DIRS.has(name)) files.push(...walk(path));
    } else if (name === "index.html") {
      files.push(path);
    }
  }
  return files;
}

/** Index just past the element that opens at `start`, counting nested tags of the same name. */
function elementEnd(html, start, tag) {
  const re = new RegExp(`<${tag}[\\s>]|</${tag}>`, "gi");
  re.lastIndex = start;
  let depth = 0;
  let match;
  while ((match = re.exec(html))) {
    if (match[0].startsWith("</")) {
      depth -= 1;
      if (depth === 0) return match.index + match[0].length;
    } else {
      depth += 1;
    }
  }
  return html.length;
}

/** Every [start, end) span of the elements that open with `needle` inside a `tag`. */
function spans(html, needle, tag) {
  const found = [];
  let from = 0;
  for (;;) {
    const at = html.indexOf(needle, from);
    if (at < 0) return found;
    const start = html.lastIndexOf(`<${tag}`, at);
    const end = elementEnd(html, start, tag);
    found.push([start, end]);
    from = end;
  }
}

const inside = (list, at) => list.some(([start, end]) => at >= start && at < end);

const routeOf = (file) =>
  `/${relative(OUT, file)
    .split(sep)
    .join("/")
    .replace(/index\.html$/, "")}`;

if (!existsSync(OUT)) {
  console.error("✗ out/ not found — run `npm run build` first.");
  process.exit(1);
}

const redirectSources = new Set();
const redirectsFile = join(OUT, "_redirects");
if (existsSync(redirectsFile)) {
  for (const line of readFileSync(redirectsFile, "utf8").split(/\r?\n/)) {
    const from = line.trim().split(/\s+/)[0];
    if (from && !from.startsWith("#")) redirectSources.add(from);
  }
}

/** route → { canonical, noindex, links: [{ href, zone }] } */
const pages = new Map();
for (const file of walk(OUT)) {
  // Blank the scripts (the RSC payload repeats every href as a string) without moving offsets.
  const html = readFileSync(file, "utf8").replace(/<script\b[\s\S]*?<\/script>/gi, (m) =>
    " ".repeat(m.length),
  );
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null;
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);

  const mainStart = html.indexOf('<main id="main"');
  const main = mainStart >= 0 ? [[mainStart, elementEnd(html, mainStart, "main")]] : [];
  const breadcrumbs = spans(html, 'aria-label="פירורי לחם"', "nav");
  const hidden = spans(html, 'class="live-updates"', "section");

  const links = [];
  for (const match of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/gi)) {
    const at = match.index ?? 0;
    let zone = "chrome";
    if (inside(main, at)) {
      if (inside(hidden, at)) zone = "hidden";
      else if (inside(breadcrumbs, at)) zone = "breadcrumb";
      else zone = "content";
    }
    links.push({ href: (match[1] ?? "").replace(/&amp;/g, "&"), zone });
  }
  pages.set(routeOf(file), { canonical, noindex, links });
}

const isIndexable = (route) => {
  const page = pages.get(route);
  return Boolean(page && !page.noindex && page.canonical === `${ORIGIN}${route}`);
};

/** Resolve an href to an internal path, or null for tel:, mailto:, WhatsApp, external, #… */
function internalPath(href) {
  let path = href.trim();
  if (path.startsWith(ORIGIN)) path = path.slice(ORIGIN.length) || "/";
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  return path.split("#")[0]?.split("?")[0] ?? null;
}

const breaches = [];
/** target → Set of indexable source routes, by zone family. */
const contentIn = new Map();
const anyIn = new Map();
/** source → Set of internal targets linked from its content. */
const contentOut = new Map();

for (const [source, page] of pages) {
  const sourceCounts = isIndexable(source);
  for (const { href, zone } of page.links) {
    // Assertion 1: an href with no scheme that does not start with /, # or ? is relative.
    // internalPath() returns null for it, as for an external link, so it is caught here.
    const raw = href.trim();
    if (raw && !/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^[/#?]/.test(raw)) {
      breaches.push(`${source}: links ${raw}, a relative URL — write it root-relative`);
      continue;
    }
    const path = internalPath(href);
    if (!path) continue;

    const isFile = /\.[a-z0-9]+$/i.test(path);
    if (isFile) {
      if (!existsSync(join(OUT, path))) breaches.push(`${source}: links a missing file ${path}`);
      continue;
    }
    if (!path.endsWith("/")) breaches.push(`${source}: links ${path} without the trailing slash`);
    const target = path.endsWith("/") ? path : `${path}/`;
    if (redirectSources.has(path) || redirectSources.has(target)) {
      breaches.push(`${source}: links ${target}, a redirect source in _redirects`);
    }
    const targetPage = pages.get(target);
    if (!targetPage) {
      breaches.push(`${source}: links ${target}, which is not an emitted page`);
      continue;
    }
    if (!targetPage.canonical) {
      breaches.push(`${source}: links ${target}, which has no canonical`);
    } else if (targetPage.canonical !== `${ORIGIN}${target}`) {
      breaches.push(
        `${source}: links ${target}, whose canonical is ${targetPage.canonical} — link the canonical URL`,
      );
    }

    if (target === source || !sourceCounts || zone === "hidden") continue;
    if (!anyIn.has(target)) anyIn.set(target, new Set());
    anyIn.get(target)?.add(source);
    if (zone === "content") {
      if (!contentIn.has(target)) contentIn.set(target, new Set());
      contentIn.get(target)?.add(source);
      if (!contentOut.has(source)) contentOut.set(source, new Set());
      contentOut.get(source)?.add(target);
    }
  }
}

const indexable = [...pages.keys()].filter(isIndexable).sort();
for (const route of indexable) {
  if (route !== "/" && !anyIn.has(route))
    breaches.push(`${route}: orphan — no indexable page links it`);
}

const summary = [];
for (const [name, isMember] of Object.entries(CLUSTERS)) {
  const members = indexable.filter(isMember);
  // Assertion 4: membership is read from the emitted routes as well, so a cluster page that
  // stops being indexable fails here instead of silently leaving the checks below.
  if (members.length === 0) breaches.push(`${name}: no indexable page matches this cluster`);
  for (const route of [...pages.keys()].filter(isMember).sort()) {
    if (isIndexable(route)) continue;
    const page = pages.get(route);
    const canonical = page?.canonical ?? "";
    // A twin (the flagship's /services/ page) may canonicalise to a page of its own cluster.
    const twinOf = canonical.startsWith(ORIGIN) ? canonical.slice(ORIGIN.length) : "";
    if (members.includes(twinOf)) continue;
    let why = "has no canonical";
    if (page?.noindex) why = "is noindex";
    else if (canonical) why = `canonicalises to ${canonical}`;
    breaches.push(`${route}: a ${name} page that ${why}, so the cluster checks skip it`);
  }
  let minSources = Infinity;
  let minSiblings = Infinity;
  for (const route of members) {
    const sources = contentIn.get(route)?.size ?? 0;
    const siblings = [...(contentOut.get(route) ?? [])].filter(
      (target) => target !== route && members.includes(target),
    ).length;
    minSources = Math.min(minSources, sources);
    minSiblings = Math.min(minSiblings, siblings);
    if (sources < MIN_CONTENT_SOURCES) {
      breaches.push(
        `${route}: ${sources} content source(s), needs ${MIN_CONTENT_SOURCES} (link it from related pages' copy)`,
      );
    }
    if (members.length > 1 && siblings < Math.min(MIN_SIBLINGS, members.length - 1)) {
      breaches.push(
        `${route}: links ${siblings} sibling ${name} page(s) in its content, needs ${MIN_SIBLINGS}`,
      );
    }
  }
  summary.push(
    `  ${name.padEnd(9)} ${String(members.length).padStart(2)} pages · fewest content sources ${minSources} · fewest siblings linked ${minSiblings}`,
  );
}

console.log(`Link graph: ${pages.size} pages, ${indexable.length} indexable.`);
console.log(summary.join("\n"));
if (breaches.length) {
  console.error(`\n✗ ${breaches.length} breach(es):`);
  for (const line of [...new Set(breaches)]) console.error(`  - ${line}`);
  process.exit(1);
}
console.log(
  "✓ Every link resolves to a canonical page, nothing is orphaned, every cluster page is linked and links its siblings.",
);
