# Performance guidelines — budgets and rules

Hard numbers, not aspirations. Every budget below was **measured from `out/` on 2026-08-26**, at 43
emitted routes. `perf-a11y-auditor` audits against this file; `/performance-web-vitals` carries the
diagnostic playbook. Re-measured on 2026-11-14 at 49 pages — see the note under §3.

---

## 1. This site's actual performance profile

Since 2026-11-03 the site carries AI page images (CLAUDE.md §15; the kit and its gate since
2026-11-02): one `fetchpriority="high"` image per page, the rest lazy, WebP under per-class byte
budgets enforced by `scripts/images/check-images-out.mjs`.
On pages without a lead image above the fold the LCP is still text.

Since 2026-11-03 the header carries the logo (`lib/brand.ts`): a 24 KB PNG under `/_next/static/media/`,
eager with its own `fetchpriority="high"` (the fleet pattern; the images gate counts priority on
content images only). So a built page shows two `fetchpriority="high"` images where it has a lead
image — the logo and that one content image. The footer copy of the same file is lazy.

Measured composition, 2026-08-26:

| What                 | Measured                                                       |
| -------------------- | -------------------------------------------------------------- |
| `out/` total         | 8.3 MB (43 routes)                                             |
| **Webfonts**         | **228 KB across 11 `woff2`** — Rubik + Heebo, Hebrew + Latin   |
| Total JS emitted     | **756 KB raw / 238 KB gzip** (was 1018 KB before 2026-08-30)   |
| Largest single chunk | 168.8 KB raw → **52.5 KB gzip** — **react-dom**, not removable |
| Total CSS            | 48 KB                                                          |
| Homepage HTML        | 242.6 KB raw → **27.9 KB gzip**                                |
| Service page HTML    | 134.2 KB raw                                                   |
| Guide HTML           | 119–124 KB raw                                                 |
| Per-route JS delta   | ~219 B                                                         |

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

**The real costs, ranked (post-2026-08-30, before the page images of §8):** fonts → react-dom →
inline SVG duplication. Fonts are now
the only one of the three that is actually reducible. Everything else is noise.

---

## 2. Core Web Vitals targets

Measured at p75, mobile, throttled — the same conditions CrUX uses.

| Metric   | Target   | Fail     | This site's risk                                                                                                                              |
| -------- | -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **LCP**  | ≤ 2.0 s  | > 2.5 s  | Text LCP gated on webfont load — `display: swap` means FOUT, not a blocked paint; on a page with a lead image above the fold, that image (§8) |
| **INP**  | ≤ 150 ms | > 200 ms | Low: only 3 client components on the whole site (4 until 2026-11-02)                                                                          |
| **CLS**  | ≤ 0.05   | > 0.1    | Font swap reflow; any unreserved dynamic block                                                                                                |
| **TTFB** | ≤ 200 ms | > 500 ms | Cloudflare edge, static HTML — should be trivially met                                                                                        |
| **FCP**  | ≤ 1.5 s  | > 2.5 s  | —                                                                                                                                             |

**On a page without a lead image above the fold, LCP is a text node**, and its timing is dominated by
when Hebrew glyphs become available. Where a lead image sits above the fold, it can be the LCP
element instead (§8: `/services/cctv/`, measured 2026-11-03). Either way the fonts gate the text,
which is why §4 matters more than anything else in this file.

---

## 3. Hard budgets

**A build that breaks any of these does not ship** without an explicit, recorded decision.

| Budget                       | Limit      | Measured 2026-08-30  | Headroom |
| ---------------------------- | ---------- | -------------------- | -------- |
| Total webfont bytes          | **250 KB** | 228 KB               | 22 KB    |
| Webfont files                | **12**     | 11                   | 1        |
| Largest JS chunk (gzip)      | **60 KB**  | 52.5 KB (react-dom)  | 7.5 KB   |
| Largest JS chunk (raw)       | **200 KB** | 168.8 KB (react-dom) | 31 KB    |
| Total JS emitted (raw)       | **1.2 MB** | **756 KB**           | ~470 KB  |
| Total JS emitted (gzip)      | **300 KB** | **238 KB**           | 62 KB    |
| Total CSS                    | **60 KB**  | 48 KB                | 12 KB    |
| HTML per route (gzip)        | **40 KB**  | 27.9 KB (worst)      | 12 KB    |
| HTML per route (raw)         | **300 KB** | 242.6 KB (worst)     | 57 KB    |
| Client components site-wide  | **6**      | 4                    | 2        |
| Third-party origins at load  | **2**      | 1 (googletagmanager) | 1        |
| Blocking requests before FCP | **0**      | 0                    | —        |
| `out/` total                 | **26 MB**  | 9.4 MB (pre-images)  | —        |

**The headroom column is the point.** Fonts and the largest chunk are both within 10% of their limit,
and **neither is comfortably reducible** — the chunk is react-dom, and the fonts are a design
decision (§4). Adding one more font weight, or one more animation library, breaks them. Check before
adding, not after.

> The JS budgets gained real headroom on 2026-08-30 when framer-motion was removed (1018 → 756 KB
> raw). **Do not spend it on another library** — that is exactly how a site gets slow one reasonable
> 20 KB decision at a time.

> **2026-10-11 — the fleet live-kit (CLAUDE.md §14), measured on its draft build.** Every budget
> still holds, and two lost real headroom:
>
> - **HTML per route:** +17 KB raw / +5.9 KB gzip / +3.2 KB brotli on every page — the kit prints
>   each live part twice (in the HTML and again in the RSC payload). Worst is still the homepage:
>   257.5 KB raw (limit 300), **33.8 KB gzip (limit 40)**.
> - **Third-party origins at load: 2 of 2** — googletagmanager, plus the one status-switch read
>   from `imgquarry.com` after first paint. No headroom left: a third origin breaks the budget.
> - JS +15.5 KB raw / 5.9 KB gzip (`/assets/live.js`, deferred, no framework): 771 KB / 244 KB.
>   CSS +4.4 KB (51.6 KB). `out/` +0.95 MB (9.2 MB). Client components unchanged (the live
>   components are server-only); blocking requests unchanged (the two live scripts are inline).

> **2026-11-14 — re-measured from a fresh build of 49 pages, with the §11 commands.** Every
> measured budget still holds, and **HTML per route is now the tightest**:
>
> - **HTML per route:** the homepage is still the worst page, at **291.4 KB raw (limit 300) and
>   38.5 KB gzip (limit 40)**. That leaves 1.5 KB of gzip headroom, so measure before adding anything
>   to the homepage. Next come `/construction/` (221 KB raw) and `/services/cctv/` (209 KB).
> - JS 794.6 KB raw / 249.8 KB gzip. The largest chunk is still react-dom, 168.8 KB raw / 52.4 KB
>   gzip. CSS 52.4 KB. Fonts unchanged: 11 `woff2`, 228 KB on disk (§4), none preloaded.
> - Client components: **3** — `LeadForm`, `Navbar`, `Reveal`. The fourth, `BeforeAfterSlider`,
>   left with `/projects/` on 2026-11-02.
> - `out/` is 18 MB on disk (`du -sh out`), of which `out/images/` is about 5 MB (budgets 26 MB and
>   16 MB).

---

## 4. Font policy

**Two earlier claims in this file were wrong. Both were corrected on 2026-08-30 by reading the
emitted `@font-face` rules instead of the directory listing.**

### What actually ships

11 `woff2` files, 228 KB **on disk**. That is not the wire cost. Per family and subset:

| Family    | Subset           | Size        | Fetched on a Hebrew page? |
| --------- | ---------------- | ----------- | ------------------------- |
| **Rubik** | latin            | 34.5 KB     | yes                       |
| Rubik     | **arabic**       | **31.7 KB** | **never**                 |
| Rubik     | latin-ext        | 18.8 KB     | rarely                    |
| Rubik     | **cyrillic**     | **14.8 KB** | **never**                 |
| Rubik     | **cyrillic-ext** | **12.0 KB** | **never**                 |
| Rubik     | hebrew           | 9.1 KB      | yes                       |
| **Heebo** | latin            | 29.4 KB     | yes                       |
| Heebo     | symbols/marks    | 23.2 KB     | rarely                    |
| Heebo     | latin-ext        | 14.4 KB     | rarely                    |
| Heebo     | symbols          | 13.9 KB     | rarely                    |
| Heebo     | hebrew           | 11.7 KB     | yes                       |

**Rubik alone carries 58.5 KB of Arabic and Cyrillic** that this site will never render. Those files
sit in `out/` but are gated by `unicode-range` and **never downloaded**, so they inflate the 8.3 MB
export figure and nothing else.

> ❌ **Correction 1:** _"228 KB is the dominant byte cost and the likely LCP driver."_ The realistic
> wire cost for a Hebrew page is **~85 KB** — Rubik hebrew+latin (43.6) plus Heebo hebrew+latin
> (41.1). Judging font cost from `du` on the media directory overstates it by 2.7×.
>
> ❌ **Correction 2:** _"Drop Rubik to the weights actually used."_ **Not possible, and not needed.**
> Both are **variable** fonts — the CSS reports `font-weight: 300 900` (Rubik) and `100 900` (Heebo).
> Every weight is already free inside one file per subset. There are no unused weights to cut.

### The real finding: nothing is preloaded

```bash
grep -c 'as="font"' out/index.html   # → 0
```

**Zero fonts are preloaded on any page.** They are discovered only after the stylesheet parses, which
puts the critical path at HTML → CSS → font — a full extra round trip before Hebrew glyphs can paint.
With `display: swap` that means a visible FOUT and a late swap, which is both the LCP tail and a CLS
contributor.

**This is the highest-value remaining font work — larger than the choice of families.** It is not a
one-line fix: `next/font` skips automatic preloading when a font is consumed as a CSS variable
(`variable:`) rather than through `.className`, which is exactly how `lib/fonts.ts` wires it. And the
filenames are content-hashed, so a hand-written `<link rel="preload">` would break silently on the
next build. **Do not hardcode the paths.** Investigate the `next/font` route first.

### Rules

1. **No third font family.** Two is already one more than this site needs.
2. **`display: swap` stays.** Hebrew text in a fallback then swapping beats an invisible heading.
3. **`next/font` self-hosts** — no `fonts.gstatic.com`, no third-party origin. Do not "optimise" this
   back into a Google Fonts `<link>`.
4. Keep the `latin` subset. Brand names, model numbers and the phone number need it.
5. **Measure fonts from the `@font-face` rules and their `unicode-range`, never from `du`.** The
   command is in §11.

### Still open, and genuinely a design decision

**Do we need two families?** Dropping to Heebo alone would save roughly **43 KB on the wire** (not the
114 KB a naive disk reading suggests). That is real but modest, and it costs the heading/body
distinction the brand currently has. **Owner/design call, not an engineering one** — and it should be
weighed _after_ the preload question, which is free and larger.

---

## 5. Layout stability

- **Reserve space for anything that changes size after paint.** `<main>` already carries
  `pb-16 lg:pb-0` to reserve the sticky bar's height — that pattern is the model.
- Fonts: keep fallback metrics close. `next/font` generates a size-adjusted fallback automatically;
  do not override it with a manual `font-family` fallback chain that defeats it.
- Every image gets explicit `width`/`height` or an aspect-ratio box. No exceptions, even with
  `images.unoptimized`. Since 2026-11-02 the images gate fails any `<img>` on a built page without
  numeric `width`/`height` (CLAUDE.md §15).
- **Never insert content above existing content after hydration.** This is the rule that kills
  client-side personalization above the fold — see
  [mobile-ux-and-personalization.md](mobile-ux-and-personalization.md) §7.

---

## 6. JavaScript policy

### Server Components by default

`"use client"` is added **only** for state, effects, or browser APIs, and only at the leaf. The
current client-component register is three files (four until `BeforeAfterSlider` left with
`/projects/` on 2026-11-02) — keep it under six. The live-kit components
(`components/live/Live.tsx`) are server-only; the browser side is the deferred
`public/assets/live.js`. The three client files:

| Component  | Why client                   | Cost                                    |
| ---------- | ---------------------------- | --------------------------------------- |
| `LeadForm` | form state, fetch            | justified — it is the conversion target |
| `Navbar`   | dropdown / mobile menu state | justified                               |
| `Reveal`   | IntersectionObserver         | ~300 B since 2026-08-30 (was 262 KB)    |

### framer-motion — removed 2026-08-30

`Reveal` now uses a CSS transition driven by `IntersectionObserver`, and framer-motion is gone from
`package.json`. **Total JS fell 1018 KB → 756 KB raw** (238 KB gzip).

**Two claims this file previously made were wrong, and the correction matters more than the win:**

1. ❌ _"framer-motion is the largest chunk on the site (168.8 KB / 53.6 KB gzip)."_ **It was not.**
   That chunk is **react-dom**, and it is still there at 168.8 KB / 52.5 KB gzip after framer-motion
   was fully removed. The claim came from backlog §10.2 and was repeated here without being checked
   against the chunk's contents. framer-motion's real weight was ~262 KB raw spread across route
   chunks, not concentrated in the shared bundle.
2. ❌ _"Removing it removes the need for `style-src 'unsafe-inline'`."_ **It does not.** The export
   carries **362 elements with a `style` attribute** from four independent sources: `EmailOff`
   (`display:contents`, 170×), `Reveal`'s `transition-delay`, the GTM `<noscript>` iframe, and
   `BeforeAfterSlider`'s width/offset. The CSP concession was never framer-motion's to remove.
   (Re-measured 2026-11-14: 501 elements from four sources. The slider is gone, the live-kit
   wrappers in `components/live/Live.tsx` add `display:contents`, and the page images carry no
   `style` attribute — [ux-cro-security.md](ux-cro-security.md) §9.)

**What the change did buy, genuinely:** 262 KB raw off the JS total, one dependency gone, and
`prefers-reduced-motion` that actually applies — the global CSS block could never reach framer-motion's
inline JS styles, so the old component had to call `useReducedMotion()` itself and remember to. A CSS
transition is covered with no cooperation.

> **The lesson worth keeping:** a chunk's size was attributed to a library by assumption. Always
> confirm what is _in_ a chunk before planning work around removing it:
>
> ```bash
> node -e "const s=require('fs').readFileSync(process.argv[1],'utf8');for(const k of ['react-dom','framer','motion','lucide'])console.log(k, s.includes(k))" "$(find out -name '*.js' -exec ls -S {} + | head -1)"
> ```

### Rules

- **No new dependency** without answering "can the platform already do this?" in writing.
- No client-side routing library, no state manager, no animation library beyond what ships today.
- `lucide-react` icons are tree-shaken per import — never `import * from "lucide-react"`.

---

## 7. Icons and inline SVG

On 2026-08-26, 50.8 KB of the homepage's HTML — **21%** — was inline SVG, because each lucide icon
serialises in full at every occurrence. Repeated icons (phone, WhatsApp, chevrons) are duplicated
many times per page.

Not urgent (gzip compresses repeated markup extremely well), but the fix is cheap when a page is
already being touched: define the repeated icons once in an SVG `<symbol>` sprite and reference them
with `<use>`. Do it opportunistically, not as a dedicated project.

---

## 8. Images

Page images (CLAUDE.md §15), decided 2026-11-02: large / half / tile / thumb ≤ 200 / 170 / 120 / 80 KB, a
page ≤ 600 KB (`/construction/` 800 KB, `/gallery/` 2.5 MB), `out/images/` ≤ 16 MB, so the `out/` line
above rose from 12 MB to 26 MB as a recorded decision. They are local `/images/` WebP, not imgquarry.

- `next.config.mjs` sets `images: { unoptimized: true }` — mandatory under `output: "export"`.
  `next/image` will not optimise anything. Sizing and format are **entirely manual**.
- **The Cloudflare image pipeline on `imgquarry.com` (`manifest.images.mediaHost`) is used, but
  not for page images.** It serves the share card: `og:image`, `twitter:image` and the JSON-LD
  `image` are `imgquarry.com/cdn-cgi/image/…/visionsecurity/og.jpg`. And since the fleet live-kit
  (2026-10-11, CLAUDE.md §14), `/assets/live.js` on every page reads
  `imgquarry.com/status/fleet.json` after first paint. The kit's `mediaUrl`, `srcsetFor` and
  `preloadPropsFor` stay unreferenced, and `SiteImage` only ever gets local paths (page images, the
  logo). So the `preconnect` that `app/layout.tsx` emits to the host is used, by the status read;
  crawlers and social platforms fetch the share card, not the page.
- ⚠️ **Do not simply delete that `preconnect`.** `ops/deploy-site.ps1`'s output gate **requires** it
  (a `mediaHost` with no preconnect fails the deploy by design), and the status read uses it.
  Removing it means changing the gate and the layout together in one commit.

**Page images go through the page-images toolkit** (CLAUDE.md §15): WebP at a fixed box, explicit
dimensions, `loading="lazy"` below the fold, exactly one `fetchpriority="high"`. `SiteImage` emits no
`srcset` for a local file; 720 px phone copies are the follow-up if a phone LCP misses 2.0 s.

**Measured 2026-11-03, after the images shipped** (Lighthouse 12.6.1 mobile, simulated throttling, two runs
each, the pre-image build `755895a` and the shipped build served locally side by side):

| Page              | LCP before images | LCP with images | LCP element after    | Score before → after |
| ----------------- | ----------------- | --------------- | -------------------- | -------------------- |
| `/`               | 5.8 s             | 6.1 s           | hero paragraph       | 73 → 72              |
| `/services/cctv/` | 5.2–5.5 s         | 5.5 s           | the PageHeader image | 76–78 → 76           |

The phone LCP misses 2.0 s with or without images: it is gated on the Hebrew webfonts and the client JS
(§4, §6), and the images add 0.2–0.3 s. Phone copies would trim that share; the fonts are the larger lever.
CLS stayed at 0.000–0.006 on the live site. PageSpeed Insights could not be used that day (keyless quota 0).

---

## 9. Caching and the edge

`public/_headers` is the only route to response headers under `output: "export"`.

| Path              | Policy                                | Why                                                                                                |
| ----------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `/_next/static/*` | `public, max-age=31536000, immutable` | content-hashed filenames — safe forever                                                            |
| fonts (`*.woff2`) | covered by the row above              | `next/font` emits all 11 under `/_next/static/media/`, content-hashed                              |
| `/images/*`       | `public, max-age=2592000`             | an installed page image is never edited in place: a replacement is a new file name (CLAUDE.md §15) |
| HTML              | short TTL, revalidate                 | content changes on deploy                                                                          |

Cloudflare Pages serves from the edge with Brotli by default — **do not hand-compress assets**.

**HSTS comes from the Cloudflare zone**, not from `_headers`. Verify headers on the wire, always.

---

## 10. Third-party budget

**Exactly one third-party origin at load: `www.googletagmanager.com`.** Keep it that way. One
recorded exception since 2026-10-11: the live kit's status read from `imgquarry.com` after first
paint (CLAUDE.md §14), which §3 counts as the second of the two budgeted origins.

- GTM's inline bootstrap is async and non-blocking. It is not the only inline script: the live kit
  adds `#live-calm` and `#live-head` (both hashed in the CSP), and Next writes its own
  `self.__next_f` payload scripts ([ux-cro-security.md](ux-cro-security.md) §9).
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

# Font payload — ON DISK. This OVERSTATES the wire cost; see §4.
find out -name "*.woff2" | wc -l
du -ch $(find out -name "*.woff2") | tail -1

# Font payload — BY FAMILY AND SUBSET, which is what actually gets fetched.
# Anything whose unicode-range excludes Hebrew and Latin is never downloaded here.
node -e "
const fs=require('fs'),cp=require('child_process');
const css=cp.execSync('cat out/_next/static/css/*.css',{encoding:'utf8'});
for(const m of css.matchAll(/@font-face\{([^}]*)\}/g)){
  const f=m[1];
  const fam=(f.match(/font-family:\s*'?([^;']+)'?/)||[])[1];
  const src=(f.match(/url\(([^)]+)\)/)||[])[1];
  const uni=(f.match(/unicode-range:([^;]+)/)||[])[1]||'all';
  if(!src) continue;
  const kb=(fs.statSync('out'+src).size/1024).toFixed(1);
  console.log(kb.padStart(6)+' KB  '+fam.trim().padEnd(22)+uni.trim().slice(0,44));
}"

# Are fonts preloaded at all? 0 means an extra round trip before Hebrew paints (§4).
grep -c 'as="font"' out/index.html

# Total JS, largest chunk raw
du -ch $(find out -name "*.js") | tail -1
find out -name "*.js" -exec ls -la {} \; | sort -k5 -rn | head -3

# Largest chunk, gzipped — the number that matters on the wire
gzip -c "$(find out -name '*.js' -exec ls -S {} + | head -1)" | wc -c

# Worst-case HTML, raw and gzipped
ls -S $(find out -name index.html) | head -1 | xargs ls -la
gzip -c out/index.html | wc -c

# Client components — the directive at the start of a line only: components/live/Live.tsx and
# lib/live/head-script.mjs mention it in comments (expect 3 today)
grep -rl '^"use client"' app components lib | wc -l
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
