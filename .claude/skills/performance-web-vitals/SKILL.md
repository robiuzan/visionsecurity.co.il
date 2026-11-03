---
name: performance-web-vitals
description: Core Web Vitals for this static export — the page images and their one-priority, per-class budget rules (CLAUDE.md §15), the 228 KB of Hebrew webfonts that are the real byte cost, framer-motion as the single largest chunk and the four client components that pull it, the provisioned-but-unused Cloudflare image pipeline and its dangling preconnect, and the clean-build rule. Use when investigating speed or before shipping anything heavy. Triggers: "performance", "Core Web Vitals", "LCP", "CLS", "INP", "the site is slow", "bundle size", "מהירות האתר", "PageSpeed", "lighthouse".
---

# Core Web Vitals

Measure before changing anything. The numbers below are from a real clean build — reproduce them
rather than trusting them, because they move.

## What this site actually ships

```
out/                                 5.2 MB total
First Load JS shared by all          87.4 kB gzipped
  chunks/fd9d1056-*.js               53.6 kB gz   (173 KB raw)  ← framer-motion
  chunks/117-*.js                    31.9 kB gz   (125 KB raw)
  other shared                        1.9 kB gz
framework-*.js                       140 KB raw
polyfills-*.js                       113 KB raw
CSS (single file)                     47 KB raw
fonts                                228 KB across 11 woff2 files
per-route JS                         219 B — genuinely tiny
```

**Page images since 2026-11-02** (CLAUDE.md §15): local WebP through `components/images/Figure.tsx`, one
`fetchpriority="high"` image per page, the rest lazy, byte budgets enforced by the image gate.

## LCP — the usual advice does not apply

Where a page has no lead image above the fold, the LCP element is the `<h1>`; where `PageHeader media`
or `Hero figure` renders, it is that image (a `tile`, ≤ 120 KB).
That means **LCP here is a font-and-CSS problem, not an image problem.** Do not add image preloading,
`priority`, or `fetchpriority`: the one priority content image and the header logo (24 KB,
`lib/brand.ts`, eager with its own `fetchpriority`) are already handled; the rest is fonts.

**The 228 KB of fonts is the real cost.** Rubik (headings) and Heebo (body) via `next/font` in
`lib/fonts.ts`, 11 files covering Hebrew and Latin subsets. `next/font` self-hosts and preloads them,
which is right, but two families with full Hebrew coverage is a lot for a marketing site. The
highest-leverage question is whether both families earn their bytes, or whether one could carry both
roles at different weights.

Check what is actually preloaded and whether `font-display: swap` is in effect:

```bash
grep -o '<link rel="preload"[^>]*>' out/index.html
grep -o 'font-display:[a-z]*' out/_next/static/css/*.css
```

## The dangling preconnect

`site.config.json` sets `images.mediaHost: "imgquarry.com"`, and `app/layout.tsx:64-66` emits a
`preconnect` to it. But the page **never requests anything from that host** — only `ogImageMeta` is
used from the kit's media module, and OG images are fetched by crawlers, not browsers.

So the preconnect opens a TLS connection nothing uses. It is a small waste, not a crisis, but it
should either be removed or become real: `@ishub/site-kit`'s `mediaUrl`, `srcsetFor` and
`preloadPropsFor` are **unused** here, and `SiteImage` only ever gets local paths. Page images do not
use that pipeline: they are local `/images/` WebP from the page-images toolkit; the logo is a local PNG. **Never** `next/image`, which
`output: "export"` forbids optimizing.

## INP and the client-JS budget

Exactly **four** components carry `"use client"`:

| Component                               | Why                    | Cost                          |
| --------------------------------------- | ---------------------- | ----------------------------- |
| `components/ui/Reveal.tsx`              | framer-motion entrance | pulls the 173 KB framer chunk |
| `components/layout/Navbar.tsx`          | dropdown state         | small                         |
| `components/sections/FaqAccordion.tsx`* | open/close state       | small                         |
| `components/forms/LeadForm.tsx`         | form state + fetch     | small                         |

\*verify the current set with `grep -rl '"use client"' app components` — it changes.

**`Reveal` is the expensive one.** It is used across most sections, so framer-motion is on the
critical path of nearly every route for what is visually a fade-and-rise. If INP or bundle size ever
becomes the binding constraint, replacing `Reveal` with a CSS `@keyframes` + `IntersectionObserver`
implementation would drop the largest single chunk. Do not do this speculatively — measure first, and
note that any replacement must still honour `prefers-reduced-motion` (see below).

## CLS

No images means no unsized-image shift. The remaining risks:

- **Font swap.** Rubik/Heebo swapping in can reflow Hebrew headlines. `next/font` mitigates with size
  metrics; verify no visible jump.
- **Entrance animations that move layout.** `Reveal` should animate `opacity` and `transform` only —
  both are compositor-only and cause no reflow. An animation touching `height`, `margin` or `top` is a
  CLS bug.
- `StickyContact` is fixed and mobile-only; `<main>` already reserves space with `pb-16 lg:pb-0`.

## Reduced motion is a performance concern too

`app/globals.css` zeroes CSS animation under `prefers-reduced-motion: reduce` — but **framer-motion
animates via inline styles in JS and never sees that rule.** Any motion component must call
`useReducedMotion()` itself. See `/responsive-accessibility`.

## The clean-build rule

```bash
rm -rf .next out && npm run build
```

Next caches compiled modules under `.next/`, and this repo consumes `@ishub/site-kit` as a `file:`
tarball. The combination can emit stale code, or dev-only chunks, into the export. Assert:

```bash
find out -name '*.js' -size +1M -exec ls -lh {} \;    # expect nothing
du -sh out                                            # baseline ~5.2 MB
```

Deleting oversized files from `out/` afterwards is not the fix; clearing `.next` is.

## Caching

`public/_headers` already sets `Cache-Control: public, max-age=31536000, immutable` on
`/_next/static/*`, which is correct — those paths are content-hashed. HTML is served fresh by
Cloudflare Pages. Don't add a long cache to HTML.

## Measuring honestly

Local `npm run build` output is **gzipped** for JS; raw file sizes on disk are ~3× larger. Quote which
you mean. Lab tools (Lighthouse) do not give you INP — that needs field data. Say so rather than
reporting a lab number as if it were real-user performance.

Auditor: the `perf-a11y-auditor` agent, which reports performance and accessibility as two separate
verdicts.
