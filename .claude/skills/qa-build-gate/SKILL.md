---
name: qa-build-gate
description: The release gate before any deploy — the RTL guard, clean build, lint, typecheck and format:check, a route-count assertion, title/canonical/H1/JSON-LD greps over out/, sitemap parity with the emitted tree, orphan detection and the link-graph gate, chunk-weight limits, the fabricated-testimonial stop-ship, an optional axe pass, and the auditor sweep. Use before every deploy or when asked whether the site is ready to ship. Triggers: "run the build gate", "is this ready to ship", "pre-deploy check", "QA the site", "verify the build", "בדיקה לפני העלאה".
---

# Build gate

Everything here runs against `out/` — the artifact that actually ships. A passing `npm run build` is
the start of this gate, not the end of it.

## 1. Clean build

```bash
rm -rf .next out
npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build
```

**All five are blocking.** Order matters: `preflight` is the cheapest and catches the most common
class of mistake in this repo (a physical direction utility), so it runs first. `npm run gate` runs
the same five in the same order.

`npm run build` is itself gated. `prebuild` checks the live-kit copies, registers and schedule and
writes the CSP hashes (CLAUDE.md §14). `postbuild` checks the built live surfaces, the CSP hashes
(`csp-live-hashes.mjs --check`), the page images (`scripts/images/check-images-out.mjs`) and, last,
the link graph (`scripts/link-graph-check.mjs`, §8). A red `postbuild` is a failed build, even though
`out/` is complete on disk.

**The `rm -rf .next` matters.** Next caches compiled modules under `.next/`, and this repo consumes
`@ishub/site-kit` as a `file:` tarball — the combination can produce a _successful build of the wrong
code_ with no error anywhere. See `/deploy-vision-security` for the lockfile-integrity incident.

`format:check` is included because a Stop hook formats changed files; an unformatted file means
something bypassed it.

> If the build fails with "Module '@ishub/site-kit' has no exported member X" and X exists in the hub
> source, this is the tarball trap, not your code. Re-resolve the dep — see
> `/vision-security-architecture`.

## 2. Route count

```bash
find out -name index.html | wc -l          # expect 49 (47 content + noindex thank-you + 404)
grep -c '<url>' out/sitemap.xml            # expect 45
npm run images:check                       # page images: one priority per page, alt, notes, budgets (CLAUDE.md §15)
grep -rL 'property="og:image"' out --include=index.html   # expect nothing
test -f out/robots.txt && echo ok
test -f out/manifest.webmanifest && echo ok
```

The two counts deliberately differ by four: `/404/`, `/contact/thank-you/` and `/legal/terms/` are
noindex and excluded from the sitemap, and `/services/construction-guidance/` canonicalises to
`/construction/` so only the canonical is listed.

If the counts move beyond that, something was added or dropped. Reconcile before shipping —
`staticPaths` in `app/sitemap.ts` is **hand-maintained**, so a new top-level page can build fine and
be silently absent from the sitemap (CI's sitemap-parity step fails that; a local build does not).
Service, city, solution and guide routes are derived from `data/*` and are safe.

## 3. Titles — the doubled-brand check

```bash
grep -rho '<title>[^<]*</title>' out --include=index.html | sort | uniq -c | sort -rn | head -20
grep -rl "וויז'ן סקיוריטי | וויז'ן סקיוריטי" out --include=index.html
```

`app/layout.tsx` sets `template: "%s | ${SITE.name}"`, so a page that appends the brand itself gets it
twice. The second command must return **nothing**; `/about/` doubled the brand until 2026-08-17, and
CI now fails a doubled suffix. Also confirm no two routes share a `<title>` or a description.

## 4. Canonicals

```bash
grep -rL 'rel="canonical"' out --include=index.html      # expect empty
```

Every page needs exactly one self-referencing canonical with a trailing slash, byte-identical to its
`sitemap.xml` `<loc>`. Two pages differ, and both are expected: `/services/construction-guidance/`
canonicalises to `/construction/`, and the noindex `/404/` carries the homepage canonical. The
link-graph gate (§8) fails any internal link to a page whose canonical is not itself.

## 5. One H1

```bash
for f in $(find out -name index.html); do
  n=$(grep -o '<h1' "$f" | wc -l); [ "$n" -ne 1 ] && echo "$f: $n";
done
```

Expect no output.

## 6. Structured data

```bash
grep -rL 'application/ld+json' out --include=index.html          # pages with no schema
grep -rl 'BreadcrumbList'      out --include=index.html | wc -l  # expect 46: all but /, /404/, /contact/thank-you/
grep -rl 'aggregateRating\|"@type": *"Review"' out --include=index.html
```

The last command **must return nothing.** `data/testimonials.ts` holds five invented five-star
testimonials; they render as visible copy but are deliberately absent from the JSON-LD graph. Putting
them — or any rating — into structured data turns a content problem into a Google policy violation.
That is a **stop-ship**, not a warning (`docs/schema-graph.md` §4, `docs/business-facts.md`).

## 7. Sitemap parity

```bash
find out -name index.html | sed 's|^out||; s|index.html$||' | sort > /tmp/emitted.txt
grep -o '<loc>[^<]*</loc>' out/sitemap.xml \
  | sed 's|</\?loc>||g; s|https://visionsecurity.co.il||' | sort > /tmp/sitemap.txt
diff /tmp/emitted.txt /tmp/sitemap.txt
```

`/404/`, `/contact/thank-you/` and `/legal/terms/` (noindex — CI derives these from the robots meta)
and `/services/construction-guidance/` (canonicalises to `/construction/`) are expected to differ.
Nothing else should.

## 8. Orphans

```bash
# The live surfaces (CLAUDE.md §14) are sitewide chrome: the announcement bar and the seasonal
# cards sit on every page, hidden until their season, so their links are boilerplate, not context.
# Strip both regions before collecting links, or a seasonal line would mask a real orphan.
find out -name index.html -print0 \
  | xargs -0 perl -0777 -ne 's/<div class="live-topbar".*?<\/div><\/div>//gs; s/<div class="live-dialogs".*?<\/dialog><\/div>//gs; print' \
  | grep -o 'href="/[^"]*"' | sed 's|href="||; s|"$||' | sort -u > /tmp/linked.txt
comm -23 /tmp/emitted.txt /tmp/linked.txt
```

Expect exactly three lines: `/404/`, `/contact/thank-you/` and `/services/construction-guidance/`.
The first two are noindex. The flagship twin is still emitted (and canonicalises to
`/construction/`), but every service link goes through `serviceHref()` in `lib/utils.ts`, which sends
the flagship to `/construction/` — so nothing links the twin, by design. Any other line is a real
orphan.

This grep only proves that a page is linked from somewhere. The build asserts the shape of the
graph: `scripts/link-graph-check.mjs` runs last in `postbuild`, as a named CI step, and on demand as
`npm run links:check`. It fails on a link to a missing route, a redirect source, a slashless path or
a relative href; a link to a page with no canonical or a canonical that points elsewhere; an orphan
indexable page; a cluster page (the service pages with `/construction/`, the city pages, the
solution pages, the guides) with fewer than 4 content sources or fewer than 2 sibling links in its
content; a cluster page that is noindex or not self-canonical, other than a twin canonicalised to a
page of its own cluster (the flagship's `/services/construction-guidance/` → `/construction/`); and
an empty cluster. The 2026-11-14
build printed:

```
Link graph: 49 pages, 45 indexable.
  services   6 pages · fewest content sources 24 · fewest siblings linked 5
  cities    10 pages · fewest content sources 19 · fewest siblings linked 9
  solutions  6 pages · fewest content sources 10 · fewest siblings linked 5
  guides    10 pages · fewest content sources 5 · fewest siblings linked 2
```

Also check what the homepage reaches:

```bash
grep -o 'href="/[^"]*"' out/index.html | sort -u      # what the homepage actually reaches
```

See `/internal-linking`.

## 9. Output weight

```bash
find out -name '*.js' -size +1M -exec ls -lh {} \;    # expect nothing
du -sh out                                            # ~18 MB (2026-11-14); budget 26 MB (CLAUDE.md §15)
```

A polluted `.next/` is the usual cause of dev-only chunks appearing in the export. Deleting files from
`out/` afterwards is not the fix; clearing `.next` is.

## 10. Content floors

Spot-check that no route regressed below `docs/content-standards.md` §1. Strip tags, subtract site
chrome, and check the thinnest routes first — the ten city pages and the six service pages.

Three scripts check content over `out/`; CI runs the first two as named steps, so run them before a
deploy too:

```bash
node scripts/answer-block-check.mjs     # 34/34 required routes pass (40–60 words), 2026-11-14
node scripts/faq-duplication-check.mjs  # 24 FAQPage nodes, 0 accepted overlaps
node scripts/doorway-check.mjs          # the ten city pages: 684–712 words, no pair over 85%
```

## 11. Accessibility smoke test

```bash
grep -rL 'lang="he"' out --include=index.html          # expect empty
grep -rL 'dir="rtl"' out --include=index.html          # expect empty
grep -c 'דלג לתוכן הראשי' out/index.html               # skip link present
```

**Optional, manual — no gate runs it:** an axe-core pass over the built pages. Serve `out/` locally,
load every route at 375 px and 1366 px with reduced motion, set every `[data-reveal]` to `in` (so
contrast is measured on final colours), and run axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`,
`wcag21aa`. The last full run (2026-11-14, axe-core 4.10) found 0 violations on all 49 routes at both
widths. Worth doing after any change to colours, lists, focus styles or scroll boxes; see
`/responsive-accessibility`.

## 12. Auditor sweep

For a substantive change, run the relevant agents against the fresh `out/`:

| Changed                              | Run                    |
| ------------------------------------ | ---------------------- |
| metadata, routes, sitemap            | `seo-auditor`          |
| JSON-LD                              | `schema-auditor`       |
| copy, claims, testimonials           | `eeat-trust-auditor`   |
| components, colours, motion          | `perf-a11y-auditor`    |
| headers, form, deps                  | `security-auditor`     |
| any TS/React                         | `ts-react-reviewer`    |
| city pages, NAP, areaServed          | `local-seo-strategist` |
| answer blocks, llms.txt, AI crawlers | `aeo-geo-strategist`   |

## Stop-ship list

- `Review` / `AggregateRating` in JSON-LD without a verifiable public source.
- A doubled brand suffix in any `<title>`.
- A missing or non-self-referencing canonical (beyond the two expected in §4).
- Zero or multiple `<h1>` on any page.
- A route in `out/` missing from `sitemap.xml` (beyond the four expected in §7).
- Any file over 1 MB under `out/_next/`.
- `preflight`, `lint`, `typecheck`, `format:check` or `build` failing — `postbuild` included (live
  surfaces, CSP hashes, page images, link graph).
- A live claim that `docs/business-facts.md` marks unconfirmed.

## Then

`/deploy-vision-security` — dry run first. **Pushing to `main` does not deploy.**
