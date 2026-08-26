# Performance guidelines — budgets and rules

Hard numbers, not aspirations. Every budget below was **measured from `out/` on 2026-08-26**, at 43
emitted routes. `perf-a11y-auditor` audits against this file; `/performance-web-vitals` carries the
diagnostic playbook.

---

## 1. This site's actual performance profile

Most performance advice assumes an image-heavy page. **This site ships zero raster images.** The
standard LCP playbook (compress the hero, preload it, set `fetchpriority`) does not apply, and
following it wastes effort on a non-problem.

Measured composition, 2026-08-26:

| What                 | Measured                                                     |
| -------------------- | ------------------------------------------------------------ |
| `out/` total         | 8.3 MB (43 routes)                                           |
| **Webfonts**         | **228 KB across 11 `woff2`** — Rubik + Heebo, Hebrew + Latin |
| Total JS emitted     | 1018 KB across all chunks                                    |
| Largest single chunk | 168.8 KB raw → **53.6 KB gzip** (framer-motion)              |
| Total CSS            | 48 KB                                                        |
| Homepage HTML        | 242.6 KB raw → **27.9 KB gzip**                              |
| Service page HTML    | 134.2 KB raw                                                 |
| Guide HTML           | 119–124 KB raw                                               |
| Per-route JS delta   | ~219 B                                                       |

**Homepage HTML breakdown** — worth knowing before anyone panics at 242 KB:

| Component                | Bytes    | Share |
| ------------------------ | -------- | ----- |
| RSC flight payload       | 134.1 KB | 55%   |
| Inline SVG (lucide)      | 50.8 KB  | 21%   |
| JSON-LD                  | 21.5 KB  | 9%    |
| Actual markup + the rest | 36.2 KB  | 15%   |

Gzip takes the whole thing to **27.9 KB on the wire**, so this is not an emergency. But it means the
two real levers on HTML weight are **the RSC payload** (a function of how much serialised server
output the page produces) and **inline SVG duplication** (the same lucide icon serialised once per
occurrence), not the copy.

**The three real costs, ranked:** fonts → framer-motion → inline SVG duplication. Everything else is
noise.

---

## 2. Core Web Vitals targets

Measured at p75, mobile, throttled — the same conditions CrUX uses.

| Metric   | Target   | Fail     | This site's risk                                                                 |
| -------- | -------- | -------- | -------------------------------------------------------------------------------- |
| **LCP**  | ≤ 2.0 s  | > 2.5 s  | Text LCP gated on webfont load — `display: swap` means FOUT, not a blocked paint |
| **INP**  | ≤ 150 ms | > 200 ms | Low: only 4 client components on the whole site                                  |
| **CLS**  | ≤ 0.05   | > 0.1    | Font swap reflow; any unreserved dynamic block                                   |
| **TTFB** | ≤ 200 ms | > 500 ms | Cloudflare edge, static HTML — should be trivially met                           |
| **FCP**  | ≤ 1.5 s  | > 2.5 s  | —                                                                                |

**LCP on this site is almost always a text node**, and its timing is dominated by when Hebrew glyphs
become available. That is why §4 matters more than anything else in this file.

---

## 3. Hard budgets

**A build that breaks any of these does not ship** without an explicit, recorded decision.

| Budget                       | Limit      | Measured 2026-08-26  | Headroom |
| ---------------------------- | ---------- | -------------------- | -------- |
| Total webfont bytes          | **250 KB** | 228 KB               | 22 KB    |
| Webfont files                | **12**     | 11                   | 1        |
| Largest JS chunk (gzip)      | **60 KB**  | 53.6 KB              | 6.4 KB   |
| Largest JS chunk (raw)       | **200 KB** | 168.8 KB             | 31 KB    |
| Total JS emitted             | **1.2 MB** | 1018 KB              | ~200 KB  |
| Total CSS                    | **60 KB**  | 48 KB                | 12 KB    |
| HTML per route (gzip)        | **40 KB**  | 27.9 KB (worst)      | 12 KB    |
| HTML per route (raw)         | **300 KB** | 242.6 KB (worst)     | 57 KB    |
| Client components site-wide  | **6**      | 4                    | 2        |
| Third-party origins at load  | **2**      | 1 (googletagmanager) | 1        |
| Blocking requests before FCP | **0**      | 0                    | —        |
| `out/` total                 | **12 MB**  | 8.3 MB               | 3.7 MB   |

**The headroom column is the point.** Several budgets are within 10% of their limit. Adding one more
font weight, or one more animation library, breaks them. Check before adding, not after.

---

## 4. Font policy — the dominant cost

228 KB across 11 files is **the single largest byte cost on the site** and the most likely LCP driver.
Two families (Rubik for headings, Heebo for body), each with Hebrew **and** Latin subsets.

### Rules

1. **No third font family.** Two is already one more than this site needs.
2. **No additional weights** without removing one. Every weight × subset is another file.
3. **`display: swap` stays.** FOUT is correct here: Hebrew text rendering in a fallback and then
   swapping beats an invisible heading. It costs a small CLS, which §5 addresses.
4. **`next/font` self-hosts** — no request to `fonts.gstatic.com`, no third-party origin, no
   `preconnect` needed. Do not "optimise" this back into a Google Fonts `<link>`.
5. Keep the `latin` subset. Brand names, model numbers and the phone number all need it.

### The open question worth testing

**Do we need two families?** Heebo alone, across both roles, would plausibly halve the font payload
and remove the largest LCP variable on the site. That is a design decision, not an engineering one —
but it is the highest-leverage performance change available and it should be tested and measured
before it is dismissed.

Second option, lower risk: **drop Rubik to the weights actually used in headings.** Audit
`font-heading` usages, count distinct weights, and cut the rest.

---

## 5. Layout stability

- **Reserve space for anything that changes size after paint.** `<main>` already carries
  `pb-16 lg:pb-0` to reserve the sticky bar's height — that pattern is the model.
- Fonts: keep fallback metrics close. `next/font` generates a size-adjusted fallback automatically;
  do not override it with a manual `font-family` fallback chain that defeats it.
- Any future image gets explicit `width`/`height` or an aspect-ratio box. No exceptions, even with
  `images.unoptimized`.
- **Never insert content above existing content after hydration.** This is the rule that kills
  client-side personalization above the fold — see
  [mobile-ux-and-personalization.md](mobile-ux-and-personalization.md) §7.

---

## 6. JavaScript policy

### Server Components by default

`"use client"` is added **only** for state, effects, or browser APIs, and only at the leaf. The
current client-component register is four files — keep it under six:

| Component           | Why client                     | Cost                                    |
| ------------------- | ------------------------------ | --------------------------------------- |
| `LeadForm`          | form state, fetch              | justified — it is the conversion target |
| `Navbar`            | dropdown / mobile menu state   | justified                               |
| `BeforeAfterSlider` | pointer interaction            | justified where used                    |
| `Reveal`            | framer-motion scroll animation | **not justified — see below**           |

### framer-motion is the largest chunk on the site

168.8 KB raw / **53.6 KB gzip**, reaching nearly every route through `Reveal`, to produce a fade-and-rise.

That is the entire framer-motion runtime paid on every page for an effect a CSS
`@keyframes` + `IntersectionObserver` (or `animation-timeline: view()`) reproduces in a few hundred
bytes — and which would then respect `prefers-reduced-motion` natively, fixing a live accessibility
defect at the same time (backlog §11.2: the global CSS reduced-motion block **cannot** reach
framer-motion, which animates via inline JS styles).

**Replacing `Reveal` with CSS is the single best performance-per-effort change available**, and it
pays three ways: ~53 KB gzip off every route, one fewer client component, and it removes the need for
`style-src 'unsafe-inline'` in the CSP ([ux-cro-security.md](ux-cro-security.md) §9).

Until then: any component using framer-motion **must** call `useReducedMotion()` itself.

### Rules

- **No new dependency** without answering "can the platform already do this?" in writing.
- No client-side routing library, no state manager, no animation library beyond what ships today.
- `lucide-react` icons are tree-shaken per import — never `import * from "lucide-react"`.

---

## 7. Icons and inline SVG

50.8 KB of the homepage's HTML — **21%** — is inline SVG, because each lucide icon serialises in full
at every occurrence. Repeated icons (phone, WhatsApp, chevrons) are duplicated many times per page.

Not urgent (gzip compresses repeated markup extremely well), but the fix is cheap when a page is
already being touched: define the repeated icons once in an SVG `<symbol>` sprite and reference them
with `<use>`. Do it opportunistically, not as a dedicated project.

---

## 8. Images

The site currently ships **no raster images in page content**. That is a performance advantage and it
should be spent deliberately, not accidentally.

- `next.config.mjs` sets `images: { unoptimized: true }` — mandatory under `output: "export"`.
  `next/image` will not optimise anything. Sizing and format are **entirely manual**.
- **A Cloudflare image pipeline is provisioned and completely unused.** `manifest.images.mediaHost`
  is `imgquarry.com`, and the kit's `mediaUrl`, `srcsetFor`, `preloadPropsFor` and `SiteImage` are
  all unreferenced. `app/layout.tsx` emits a `preconnect` to a host **nothing requests**.
- ⚠️ **Do not simply delete that `preconnect`.** `ops/deploy-site.ps1`'s output gate **requires** it;
  removing it fails the deploy by design. Either start using the pipeline, or change the gate and the
  layout together in one commit.

**When real project photography arrives** (blocked on [eeat-and-trust.md](eeat-and-trust.md) §5), it
must go through the `imgquarry.com` pipeline — which resolves the dangling `preconnect` and the unused
pipeline in the same move. Then: AVIF/WebP, explicit dimensions, `loading="lazy"` below the fold,
`fetchpriority="high"` on an above-fold LCP image, and a `srcset` covering 360/768/1280.

---

## 9. Caching and the edge

`public/_headers` is the only route to response headers under `output: "export"`.

| Path              | Policy                                | Why                                                          |
| ----------------- | ------------------------------------- | ------------------------------------------------------------ |
| `/_next/static/*` | `public, max-age=31536000, immutable` | content-hashed filenames — safe forever                      |
| `/*.woff2`        | should match the above                | fonts change rarely; currently uncovered by an explicit rule |
| HTML              | short TTL, revalidate                 | content changes on deploy                                    |

Cloudflare Pages serves from the edge with Brotli by default — **do not hand-compress assets**.

**HSTS comes from the Cloudflare zone**, not from `_headers`. Verify headers on the wire, always.

---

## 10. Third-party budget

**Exactly one third-party origin at load: `www.googletagmanager.com`.** Keep it that way.

- GTM's inline bootstrap is the only inline script. It is async and non-blocking.
- **Every tag added inside the container is a performance decision made outside this repo.** A chat
  widget, a heatmap tool, or a remarketing pixel added in GTM will not appear in any diff here and
  will not be caught by any budget in §3. Whoever administers the container owns that budget.
- A snippet in the HTML proves nothing. Assert `https://www.googletagmanager.com/gtm.js?id=<id>`
  returns **200** whenever the container id changes.

---

## 11. Measurement protocol

**Always measure from a clean build.** A stale `.next` produces numbers that do not correspond to any
shipped artifact and has sent people chasing phantom regressions here before.

```bash
rm -rf .next out
npm run build
```

Then, from the repo root:

```bash
# Route count
find out -name index.html | wc -l

# Font payload
find out -name "*.woff2" | wc -l
du -ch $(find out -name "*.woff2") | tail -1

# Total JS, largest chunk raw
du -ch $(find out -name "*.js") | tail -1
find out -name "*.js" -exec ls -la {} \; | sort -k5 -rn | head -3

# Largest chunk, gzipped — the number that matters on the wire
gzip -c "$(find out -name '*.js' -exec ls -S {} + | head -1)" | wc -c

# Worst-case HTML, raw and gzipped
ls -S $(find out -name index.html) | head -1 | xargs ls -la
gzip -c out/index.html | wc -c

# Client components
grep -rl '"use client"' app components lib | wc -l
```

**Field data beats lab data.** Chrome UX Report / Search Console Core Web Vitals is the source of
truth for whether users are actually having a fast experience. Lighthouse is for diagnosing _why_,
not for deciding _whether_.

---

## 12. The regression gate

Add to the release checklist in `/qa-build-gate`:

- [ ] Clean build (`rm -rf .next out` first).
- [ ] Every §3 budget met, measured with the §11 commands.
- [ ] Client-component count unchanged, or the addition justified in the commit body.
- [ ] No new third-party origin.
- [ ] No new font file or weight.
- [ ] No new dependency without the "can the platform do this?" answer recorded.
- [ ] If any budget is exceeded: **stop and decide explicitly.** Silently raising a limit is how a
      site gets slow one 20 KB decision at a time.
