---
name: performance-web-vitals
description: Core Web Vitals for this static export — the page images and their one-priority, per-class budget rules (CLAUDE.md §15), the Hebrew webfonts (≈85 KB on the wire, none preloaded — the real LCP lever on phones), react-dom as the largest chunk now that framer-motion is gone, the three client components (LeadForm, Navbar, Reveal) plus the deferred live-kit script, the imgquarry preconnect the live-kit status read uses while the kit's image pipeline stays unused, and the clean-build rule. Use when investigating speed or before shipping anything heavy. Triggers: "performance", "Core Web Vitals", "LCP", "CLS", "INP", "the site is slow", "bundle size", "מהירות האתר", "PageSpeed", "lighthouse".
---

# Core Web Vitals

Measure before changing anything. The numbers below are from a real clean build — reproduce them
rather than trusting them, because they move. The budgets that gate a ship live in
`docs/performance-guidelines.md` §3 (and §8 for images); this skill is the diagnostic playbook.

## What this site actually ships

Measured from `out/` on 2026-11-14 (49 routes; KB = 1024 bytes, gzip at the default level):

```
out/                          ≈ 18 MB total (budget 26 MB) — out/images/ ≈ 5 MB of it
chunks/fd9d1056-*.js          168.8 KB raw / 52.4 KB gz   ← react-dom, the largest chunk
chunks/117-*.js               121.7 KB raw / 31.2 KB gz
framework-*.js                136.7 KB raw
polyfills-*.js                110.0 KB raw (noModule — legacy browsers only)
all JS in out/                ≈ 795 KB raw (budget 1.2 MB)
CSS (single file)              52.4 KB raw
fonts                         11 woff2, 213.7 KB of files (228 KB by du) — ≈ 85 KB fetched on a Hebrew page
/assets/live.js (live kit)     16.7 KB raw / 6.3 KB gz, deferred
per-route JS                  160–349 B — genuinely tiny
```

framer-motion left the site on 2026-08-30. The 168.8 KB chunk that used to be blamed on it is
react-dom, and it is still there (performance-guidelines §6 records the correction) — always check
what is _in_ a chunk before planning work around removing it.

**Page images** (CLAUDE.md §15, installed 2026-11-03): 126 placements on 43 routes, local WebP through
`components/images/Figure.tsx`, one `fetchpriority="high"` content image per page, the rest lazy, byte
budgets enforced by the images gate in `postbuild`.

## LCP — the usual advice does not apply

The phone LCP misses 2.0 s with or without images — measured 2026-11-03 (performance-guidelines §8):
on `/` the LCP element is the hero paragraph (6.1 s, simulated throttling), on `/services/cctv/` the
`PageHeader` image (5.5 s); the images added 0.2–0.3 s. That means **LCP here is a font-and-script
problem first, not an image problem.** Do not add image preloading, `priority`, or `fetchpriority`:
the one priority content image and the header logo (24 KB, `lib/brand.ts`, eager with its own
`fetchpriority`) are already handled.

**The fonts are the larger lever.** Rubik (headings) and Heebo (body) via `next/font` in
`lib/fonts.ts`, `display: "swap"`: 11 files on disk, but `unicode-range` keeps the Arabic, Cyrillic and
extended subsets from ever downloading here, so a Hebrew page fetches ≈ 85 KB (performance-guidelines
§4). `next/font` self-hosts them, but **none is preloaded** — it skips automatic preloading when a font
is consumed as a CSS variable, which is how `lib/fonts.ts` wires both — so the critical path is
HTML → CSS → font. That preload question is the highest-value font work; whether both families earn
their bytes (≈ 43 KB on the wire for the second one) is a design call to weigh after it. Never
hardcode a `<link rel="preload">`: the filenames are content-hashed.

Check what is actually preloaded and whether `font-display: swap` is in effect:

```bash
grep -o '<link rel="preload"[^>]*>' out/index.html     # today: the logo, the lead image, a webpack chunk
grep -c 'as="font"' out/index.html                      # 0 — no font preloaded
grep -o 'font-display:[a-z]*' out/_next/static/css/*.css
```

## The imgquarry preconnect — used, by the live kit

`site.config.json` sets `images.mediaHost: "imgquarry.com"`, and `app/layout.tsx` emits a
`preconnect` to it (with `crossorigin`). Since 2026-10-12 the page does request that host:
`/assets/live.js` reads the fleet status switch at `https://imgquarry.com/status/fleet.json` after
first paint (CLAUDE.md §14). The business node's `image` (the OG share card) is an imgquarry URL too,
but crawlers fetch that, not browsers.

The kit's image pipeline is still **unused** here: `@ishub/site-kit`'s `mediaUrl`, `srcsetFor` and
`preloadPropsFor` are unreferenced, and `SiteImage` only ever gets local paths — page images are local
`/images/` WebP from the page-images toolkit, the logo a local PNG. **Never** `next/image`, which
`output: "export"` forbids optimizing. Do not delete the preconnect either: `ops/deploy-site.ps1`'s
output gate requires it, and the status read uses it.

## INP and the client-JS budget

Exactly **three** components carry the `"use client"` directive:

| Component                       | Why                                       | Cost                          |
| ------------------------------- | ----------------------------------------- | ----------------------------- |
| `components/ui/Reveal.tsx`      | `IntersectionObserver` + a CSS transition | ~300 B (since 2026-08-30)     |
| `components/layout/Navbar.tsx`  | dropdown and mobile-menu state            | small                         |
| `components/forms/LeadForm.tsx` | form state + fetch                        | small — the conversion target |

Verify the current set with `grep -rl '^"use client"' app components` — anchor the pattern: a plain
`grep '"use client"'` also matches `components/live/Live.tsx`, whose comment says it is server-only.
`FaqAccordion` is native `<details>`/`<summary>` and ships no client JS.

Outside React, the live kit adds two small inline head scripts and the deferred `/assets/live.js` —
byte-locked kit copies (CLAUDE.md §14); change them upstream, never here.

**`Reveal` is no longer expensive.** It was framer-motion until 2026-08-30, on the critical path of
nearly every route for what is visually a fade-and-rise; it is now `IntersectionObserver` toggling a
`data-reveal` attribute, with the transition in `app/globals.css`. Any replacement must still honour
`prefers-reduced-motion` (see below), and must render content visible when JS fails.

## CLS

Every page image carries explicit `width` and `height` (the images gate fails one without them), and
the logo is a static import with its dimensions, so an image cannot shift layout. The remaining risks:

- **Font swap.** Rubik/Heebo swapping in can reflow Hebrew headlines. `next/font` mitigates with size
  metrics; verify no visible jump.
- **Entrance animations that move layout.** `Reveal` animates `opacity` and `transform` only — both
  are compositor-only and cause no reflow. An animation touching `height`, `margin` or `top` is a CLS
  bug.
- **The live bar on phones.** If the status switch ever stops answering this site's origins, each first
  page view paints the seasonal bar and then drops it — a ≈0.04 shift (CLAUDE.md §14, measured
  2026-10-11).
- `StickyContact` is fixed and mobile-only; `<main>` already reserves space with `pb-16 lg:pb-0`.

Measured on the live site on 2026-11-03: CLS 0.000–0.006 (performance-guidelines §8).

## Reduced motion is a performance concern too

`app/globals.css` zeroes CSS animation and transition time under `prefers-reduced-motion: reduce`,
and since 2026-08-30 that block covers `Reveal`, because `Reveal` is a CSS transition. A
JavaScript-driven animation would bypass it — framer-motion's inline styles always did — so any future
JS animation must check `prefers-reduced-motion` itself. See `/responsive-accessibility`.

## The clean-build rule

```bash
rm -rf .next out && npm run build
```

Next caches compiled modules under `.next/`, and this repo consumes `@ishub/site-kit` as a `file:`
tarball. The combination can emit stale code, or dev-only chunks, into the export. Assert:

```bash
find out -name '*.js' -size +1M -exec ls -lh {} \;    # expect nothing (CI fails on one)
du -sh out                                            # baseline ~18 MB (budget 26 MB)
```

Deleting oversized files from `out/` afterwards is not the fix; clearing `.next` is.

## Caching

`public/_headers` sets `Cache-Control: public, max-age=31536000, immutable` on `/_next/static/*`,
which is correct — those paths are content-hashed, the fonts and the header logo included — and 30 days
on `/images/*`, safe because an installed image is never edited in place (CLAUDE.md §15). HTML is served
fresh by Cloudflare Pages. Don't add a long cache to HTML.

## Measuring honestly

Next's build output reports **gzipped** JS; raw file sizes on disk are ~3× larger. Quote which you
mean. Lab tools (Lighthouse) do not give you INP — that needs field data. Say so rather than reporting
a lab number as if it were real-user performance.

Auditor: the `perf-a11y-auditor` agent, which reports performance and accessibility as two separate
verdicts.
