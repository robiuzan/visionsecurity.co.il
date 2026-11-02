---
name: qa-build-gate
description: The release gate before any deploy — the RTL guard, clean build, lint, typecheck and format:check, a route-count assertion, title/canonical/H1/JSON-LD greps over out/, sitemap parity with the emitted tree, orphan detection, chunk-weight limits, the fabricated-testimonial stop-ship, and the auditor sweep. Use before every deploy or when asked whether the site is ready to ship. Triggers: "run the build gate", "is this ready to ship", "pre-deploy check", "QA the site", "verify the build", "בדיקה לפני העלאה".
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
class of mistake in this repo (a physical direction utility), so it runs first.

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
find out -name index.html | wc -l          # expect 43 (41 content + noindex thank-you + 404)
grep -c '<url>' out/sitemap.xml            # expect 40
npm run images:check                       # page images: one priority per page, alt, notes, budgets (CLAUDE.md §15)
grep -rL 'property="og:image"' out --include=index.html   # expect nothing
test -f out/robots.txt && echo ok
test -f out/manifest.webmanifest && echo ok
```

The two counts deliberately differ by three: `/404/` and `/contact/thank-you/` (noindex) are
excluded from the sitemap, and `/services/construction-guidance/` canonicalises to
`/construction/` so only the canonical is listed.

If the counts move beyond that, something was added or dropped. Reconcile before shipping —
`staticPaths` in `app/sitemap.ts` is **hand-maintained**, so a new top-level page can build fine and
be silently absent from the sitemap. Service and city routes are derived from `data/*` and are safe.

## 3. Titles — the doubled-brand check

```bash
grep -rho '<title>[^<]*</title>' out --include=index.html | sort | uniq -c | sort -rn | head -20
grep -rl "וויז'ן סקיוריטי | וויז'ן סקיוריטי" out --include=index.html
```

`app/layout.tsx` sets `template: "%s | ${SITE.name}"`, so a page that appends the brand itself gets it
twice. The second command must return **nothing**; `app/about/page.tsx:13` currently makes it match.
Also confirm no two routes share a `<title>` or a description.

## 4. Canonicals

```bash
grep -rL 'rel="canonical"' out --include=index.html      # expect empty
```

Every page needs exactly one self-referencing canonical with a trailing slash, byte-identical to its
`sitemap.xml` `<loc>`.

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
grep -rl 'BreadcrumbList'      out --include=index.html | wc -l  # nested routes should carry it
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

`/404/` is expected to differ — it is correctly excluded. Nothing else should.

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

**This currently under-reports the real problem.** `/service-areas/` and the ten city pages _are_
linked — but only from each other, forming a disconnected island no chrome link reaches. A page can
be non-orphaned by this grep and still be unreachable from the homepage. Also check reachability:

```bash
grep -o 'href="/[^"]*"' out/index.html | sort -u      # what the homepage actually reaches
```

See `/internal-linking`.

## 9. Output weight

```bash
find out -name '*.js' -size +1M -exec ls -lh {} \;    # expect nothing
du -sh out                                            # baseline ~5 MB
```

A polluted `.next/` is the usual cause of dev-only chunks appearing in the export. Deleting files from
`out/` afterwards is not the fix; clearing `.next` is.

## 10. Content floors

Spot-check that no route regressed below `docs/content-standards.md` §1. Strip tags, subtract site
chrome, and check the thinnest routes first — the ten city pages and the six service pages.

## 11. Accessibility smoke test

```bash
grep -rL 'lang="he"' out --include=index.html          # expect empty
grep -rL 'dir="rtl"' out --include=index.html          # expect empty
grep -c 'דלג לתוכן הראשי' out/index.html               # skip link present
```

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
- A missing or non-self-referencing canonical.
- Zero or multiple `<h1>` on any page.
- A route in `out/` missing from `sitemap.xml`.
- Any file over 1 MB under `out/_next/`.
- `preflight`, `lint`, `typecheck`, `format:check` or `build` failing.
- A live claim that `docs/business-facts.md` marks unconfirmed.

## Then

`/deploy-vision-security` — dry run first. **Pushing to `main` does not deploy.**
