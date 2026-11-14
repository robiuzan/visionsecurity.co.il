# Implementation roadmap — delivering the strategy

The execution plan for the strategy layer added on 2026-08-26. **It supersedes nothing.**
[growth-plan.md](growth-plan.md) decided _what to build_ and its Phases 1–2 are shipped;
[optimization-backlog.md](optimization-backlog.md) ranks _findings_. This file sequences _delivery_,
starting from what is actually in production.

**Verified against the live site on 2026-08-30.**

> **Status 2026-11-14.** Sprints 0–3 shipped on 2026-08-30 and stay shipped. Their exit-gate
> counts (43 routes, 40 sitemap URLs) are that day's. The export is now 49 `index.html` (47 content
> routes, the noindex thank-you page and the 404) and 45 sitemap URLs. Sprint 4 is still
> owner-gated; its status is under its table.

---

## Sprint 0 — Ship what is already built · ✅ **DONE 2026-08-30**

> Committed as `c64a319`, deployed to Cloudflare Pages, and verified on the wire. All 13 routes plus
> `llms.txt` are live; the sitemap went 27 → **40**. See the exit gate below for the evidence.

### The gap _(as it stood before the deploy)_

Thirteen routes plus `llms.txt` are built, gated, and returning **404 in production**:

| URL               | Local build | Live        |
| ----------------- | ----------- | ----------- |
| `/`               | 200         | 200         |
| `/service-areas/` | 200         | 200         |
| `/pricing/`       | 200         | **404**     |
| `/solutions/`     | 200         | **404**     |
| `/guides/`        | 200         | **404**     |
| `/llms.txt`       | 200         | **404**     |
| `sitemap.xml`     | **40** URLs | **27** URLs |

Plus the six `/solutions/{slug}/` and four `/guides/{slug}/` pages behind those hubs.

This is the single highest-value action available anywhere in this document. Every strategy doc, every
audit, and every sprint below is worth less than deploying work that is **already finished, already
gated, and currently earning nothing.**

### Two things the live check also settled

1. **No Cloudflare managed robots.txt block is active.** Live `/robots.txt` is clean — just the older
   generated version. The zone-level AI-crawler block that `CLAUDE.md`, `/aeo-answer-content` and
   `robots.ts` all warn about is **not currently in force**. Deploying ships the explicit allow list
   from `23392be`. Re-verify after deploy; do not assume it stays this way.
2. **The live sitemap is 13 URLs behind the build**, which is exactly the undeployed route count — so
   the hand-maintained `staticPaths` array is currently correct. It will not stay correct by itself
   (Sprint 1.5).

### Steps

```powershell
# 1. Format the 5 pre-existing files that fail the gate
npm run format

# 2. Full gate — all five must pass
npm run preflight; npm run lint; npm run typecheck; npm run format:check; npm run build

# 3. Commit the WIP (12 modified + 7 untracked paths), plus the CLAUDE.md docs-map table

# 4. Dry run — Cloudflare drift check, output gate, no mutation
powershell -File "c:/Users/robiu/antigravity/Projects/Israeli services sites/ops/deploy-site.ps1" -Domain visionsecurity.co.il -DryRun

# 5. Deploy — ⚠️ PRODUCTION MUTATION, REQUIRES AN EXPLICIT ASK EVERY TIME
powershell -File ".../ops/deploy-site.ps1" -Domain visionsecurity.co.il -Confirm
```

### Exit gate — verified on the wire 2026-08-30

- [x] All 13 routes return **200** live.
- [x] Live `sitemap.xml` has **40** `<loc>` entries (was 27).
- [x] Live `/llms.txt` returns 200.
- [x] Live `/robots.txt` contains the AI-crawler allow list — all 11 agents.
- [x] `gtm.js?id=GTM-KWGGH438` returns **200**.
- [x] `mailto:` links intact — zero `cdn-cgi/l/email-protection` rewrites.
- [x] Apex **and** `www` both serve the new routes.
- [x] Headers on the wire: HSTS `max-age=15552000` (from the zone), plus the four from `_headers`.
- [ ] Sitemap resubmitted in Search Console. ← **owner action, still open**

**One thing surfaced during the deploy:** wrangler warned that `wrangler.jsonc` lacks
`pages_build_output_dir` and ignored the file. That is backlog §14.4 — the Workers-era config still
sitting in the repo — confirming it is live and not theoretical. It was harmless here because the
deploy script passes the output directory explicitly, but a stray bare `wrangler deploy` could still
take the site off Pages. Clean it up in Sprint 3.

---

## Sprint 1 — Technical SEO & schema · ✅ **DONE 2026-08-30**

Fixes defects verified in the export. All were code-side and owner-independent.

**Result:** `Service` 6 → **12**, `CollectionPage` 0 → **4**, `ItemList` 0 → **4**, `FAQPage`
25 → **24**. Two new checks now run in CI. 1.4 turned out to be already fixed.

| #   | Task                                                                                                                                                                                                                       | Source               | Effort |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ------ |
| 1.1 | **`FAQPage` duplicated across two URLs.** `app/page.tsx` and `app/faq/page.tsx` both emit `faqPageJsonLd(faqs)` from the same array — **all 7 questions identical on both**. Keep it on `/faq/`; drop or subset it on `/`. | `schema-engineer` §1 | S      |
| 1.2 | **The six `/solutions/{slug}/` pages carry no primary entity node** — `BreadcrumbList` + `FAQPage` only. Add a `Service` node or a `WebPage` with `about` → the business `@id`. Decide in `schema-graph.md` first.         | `schema-engineer` §2 | M      |
| 1.3 | **Hub pages carry `BreadcrumbList` only.** Add `CollectionPage` + `ItemList` to `/services/`, `/solutions/`, `/service-areas/`, `/guides/`. Non-fabricated, purely structural.                                             | `schema-engineer` §3 | M      |
| 1.4 | **`/about/` doubles the brand in its title** — the layout template already appends `\| וויז'ן סקיוריטי`.                                                                                                                   | `/seo-metadata`      | XS     |
| 1.5 | **Gate the hand-maintained `staticPaths`.** A new static route builds fine and is silently missing from the sitemap. Assert sitemap-vs-export parity in CI, not just locally.                                              | strategy §7          | S      |

### What actually happened

| #   | Outcome                                                                                                                                                                             |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1 | ✅ `/faq/` owns the node; the homepage keeps the visible accordion and emits none. 7 duplicated questions → **0**.                                                                  |
| 1.2 | ✅ New `solutionJsonLd()` — a `Service` node, since a solution is the same trade scoped to a property type. Decided in `schema-graph.md` §8 first, as the roadmap required.         |
| 1.3 | ✅ New `collectionPageJsonLd()` on all four hubs. 26 `ItemList` URLs, **0 dangling**. The flagship points at `/construction/`, its canonical, not the page that canonicalises away. |
| 1.4 | ✅ **Already fixed** — the Phase 3 work included it, and CI already asserts against a doubled brand. Stale roadmap item.                                                            |
| 1.5 | ✅ Real set-equality parity in CI, **both directions**. Negative-tested: drop a `<loc>` → fails; add a ghost `<loc>` → fails.                                                       |

### Two things found along the way

- **The `>=` thresholds in CI were never a parity check.** A 44th route with 40 sitemap URLs passed
  them. Now asserted as set equality, so a route missing from `staticPaths` fails the build.
- **`/faq/` shared one question each with `/services/cctv/` and `/services/alarm-systems/`** — found
  by the new checker, not by inspection. **Not fixed by deletion:** `/faq/` sat at 261 unique words
  with no floor, and cutting two Q&A blocks would have taken it to ~220. Recorded as an `ACCEPTED`
  overlap with a reason and a route out.
  **→ Resolved in Sprint 2.6:** both replaced with general questions, `/faq/` grew to 301 words, and
  the `ACCEPTED` list is now empty.

**Exit gate — met:** node census matches [schema-graph.md](schema-graph.md); no unexpected FAQ
question on two URLs; every emitted `Question` visible on its page; CI fails if a route is missing
from the sitemap. Full gate green from a clean build — 43 routes, 40 sitemap URLs.

> `schema-graph.md` was updated in the same pass — §2 re-audited, §7 marked shipped, §8 and §9 added,
> and three stale claims corrected (`/legal/*` breadcrumbs, business-node `description` and `image`).

---

## Sprint 2 — Content & AEO · ✅ **DONE 2026-08-30**

| #   | Task                                                                                                                                                                                                                                                                                                                                                          | Effort      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| 2.1 | **Answer-block audit** across all 40 live routes — question-form `<h2>`, 40–60 words, self-contained, direct answer first. The AEO surface is only as good as its worst page.                                                                                                                                                                                 | M           |
| 2.2 | **City-page doorway re-test.** All ten were rebuilt; re-run the swap test on the live copy and record the result. Do not add an 11th city until all ten pass.                                                                                                                                                                                                 | M           |
| 2.3 | **`/about/` to its 500-word floor.** Currently ~291 unique words — the only measured page below its bar, and **blocked on owner facts** (Sprint 4). Do not pad it to clear the number.                                                                                                                                                                        | S · blocked |
| 2.4 | **Comparison tables** in guides where a comparison is implied. Answer engines quote tables intact — the highest-leverage extractable format available.                                                                                                                                                                                                        | S           |
| 2.5 | **`llms.txt` maintenance rule.** It is hand-maintained and now lists routes that were 404 until Sprint 0. Add it to the release checklist.                                                                                                                                                                                                                    | XS          |
| 2.6 | **Replace the two overlapping `/faq/` questions** ("מאיזה מרחק אפשר לצפות במצלמות?", "חוטי או אלחוטי — מה עדיף?") with genuinely general ones. The service pages answer both better, so `/faq/` should stop competing — but it needs replacements, not deletions, at 261 unique words. Then drop both from `ACCEPTED` in `scripts/faq-duplication-check.mjs`. | S           |

### What actually happened

| #   | Outcome                                                                                                                                                                                                                                                                                                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1 | ✅ **Nine of ten city pages were under the 40-word answer-block floor** (33–38w); only Tel Aviv passed. All ten now sit at 41–54w, extended using facts already asserted in each city's own `buildingStock` / `localNote` — no new claims. `/solutions/` trimmed 63 → 57w. **28/28 required routes pass.** |
| 2.2 | ✅ **Doorway test passes.** 592–619 words remain per city page after removing every city name, and no pair exceeds 85% vocabulary overlap. Compare the pre-rebuild signature: two identical totals across ten pages.                                                                                       |
| 2.3 | ⏸️ **Blocked, as expected.** `/about/` is 291/500 and gated on owner facts (business-facts §B, §D). Not padded.                                                                                                                                                                                            |
| 2.4 | ✅ **Already satisfied** — all four guides ship a comparison table, each wrapped in `overflow-x-auto` with a `min-w`, so they scroll rather than break the mobile layout.                                                                                                                                  |
| 2.5 | ✅ Mechanical instead of a checklist line: CI now fails if `llms.txt` lists a URL the export does not contain. All 21 currently resolve.                                                                                                                                                                   |
| 2.6 | ✅ Both overlapping `/faq/` questions replaced with general ones. **`/faq/` went 261 → 301 unique words** — the fix made the page stronger, and the `ACCEPTED` list is now empty.                                                                                                                          |

### Three checks added, all negative-tested

`scripts/answer-block-check.mjs`, `scripts/doorway-check.mjs`, and an `llms.txt` block in CI — joining
Sprint 1's `scripts/faq-duplication-check.mjs` and the sitemap parity assertion. **Every one was
tested by breaking the thing it watches**, because a check that cannot fail is worse than no check:
it reads as coverage.

One trap worth recording: the first answer-block audit reported six pages as carrying a valid block
that did not have one. The `LeadCaptureSection` CTA heading (`מוכנים לשקט נפשי אמיתי?`) ends in a
question mark and sits on every page, so a naive scan finds it and stops. It is excluded by name.

**Exit gate — met:** every page over its floor except `/about/` (blocker recorded); every required
route carries a valid answer block; `llms.txt` matches the export.

---

## Sprint 3 — UX, performance & security · ✅ **DONE 2026-08-30**

**Result:** total JS **1018 → 756 KB** raw (238 KB gzip), framer-motion removed entirely, CSP shipped
`Report-Only`, desktop WhatsApp gap closed, and the `wrangler.jsonc` footgun defused.

### What actually happened

| #     | Outcome                                                                                                                                                                                                                                                                                                                                                                         |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1   | ✅ Fixed — **but the backlog's diagnosis was wrong.** It is a native `<input type="range">` and always was keyboard operable. The real defect was `appearance-none` stripping the focus ring with no replacement (**2.4.7**, not 2.1.1), a hint reading "drag to compare", and a bare `aria-label` announcing "50". _(The slider itself left with `/projects/` on 2026-11-02.)_ |
| 3.2   | ✅ Floating 56px WhatsApp button on `lg`+, `end-6 bottom-6` (bottom-left under RTL). Present on **43/43** pages. Navbar's phone CTA stays the primary desktop action.                                                                                                                                                                                                           |
| 3.3   | ✅ CSP shipped **Report-Only** with a real `sha256` for the inline GTM bootstrap, identical across all 43 pages. CI now asserts the hash still matches the shipped script — a stale hash silently kills analytics once enforced.                                                                                                                                                |
| 3.4   | ✅ framer-motion removed; `Reveal` is now `IntersectionObserver` + a CSS transition. **262 KB raw off the JS total.**                                                                                                                                                                                                                                                           |
| 3.5   | 📋 Measured and reframed — see below. No change made; the remaining choice is a design call.                                                                                                                                                                                                                                                                                    |
| §14.4 | ✅ `wrangler.jsonc` converted from a Workers config to a valid Pages config. Removes the deploy warning **and** makes a bare `wrangler deploy` refuse instead of pushing the site off Pages.                                                                                                                                                                                    |

### Three claims corrected by measuring

This sprint's main value was arguably in what it disproved:

1. **framer-motion was not the largest chunk.** That chunk is **react-dom** (168.8 KB / 52.5 KB gzip)
   and it is still there. The claim came from backlog §10.2 and I repeated it in
   `performance-guidelines.md` without checking the chunk's contents. framer-motion's real cost was
   ~262 KB raw spread across route chunks.
2. **Removing framer-motion did not free `style-src 'unsafe-inline'`.** The export still carries
   **362 elements with a `style` attribute** from four independent sources — `EmailOff` (170×),
   `Reveal`, the GTM `<noscript>` iframe, and `BeforeAfterSlider`. The CSP concession was never
   framer-motion's to remove.
3. **Fonts are ~85 KB on the wire, not 228 KB.** Rubik alone ships **58.5 KB of Arabic and Cyrillic**
   that a Hebrew site never fetches — `unicode-range` gates them. And "drop Rubik to the weights
   actually used" is impossible: both are **variable** fonts, so every weight is already free.

### The real font finding — and it is still open

```bash
grep -c 'as="font"' out/index.html   # → 0
```

**No font is preloaded on any page**, so the critical path is HTML → CSS → font: a full extra round
trip before Hebrew glyphs paint. That is a bigger lever than the choice of families, and it is **not**
a one-line fix — `next/font` skips auto-preload when a font is consumed as a CSS variable rather than
via `.className`, and the filenames are content-hashed, so a hand-written `<link rel="preload">` would
break silently on the next build. **Do not hardcode the paths.** Carried into Sprint 4.

**Exit gate — met:** the one open WCAG defect closed and the accessibility statement is true again;
every §3 budget met from a clean build; CSP report-only shipped with a verified hash. Full gate green
— 43 routes, 40 sitemap URLs.

---

## Sprint 3 — original plan

| #   | Task                                                                                                                                                                                                                                                                              | Effort |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 3.1 | **`BeforeAfterSlider` is not keyboard operable** — a WCAG 2.1.1 failure, live on `/projects/`, while the site publicly declares IS 5568 conformance. Arrow keys + `role="slider"` + `aria-valuenow`. **This is the one open accessibility defect and it carries legal exposure.** | S      |
| 3.2 | **Desktop has no persistent WhatsApp affordance** — `StickyContact` is `lg:hidden`. Add a compact desktop variant, or record the decision to skip it.                                                                                                                             | S      |
| 3.3 | **CSP in `Report-Only`.** One inline script (GTM), zero images, one form POST — unusually tractable. Collect a full traffic cycle before enforcing. Never enforce a first draft on a live lead-gen site.                                                                          | M      |
| 3.4 | **Replace `Reveal`'s framer-motion with CSS.** ~53.6 KB gzip off every route, one fewer client component, and it removes the `style-src 'unsafe-inline'` concession in 3.3. Best performance-per-effort change available.                                                         | M      |
| 3.5 | **Font decision: do we need two families?** 228 KB across 11 files is the dominant byte cost and the likely LCP driver. Heebo alone would roughly halve it. Design call, not engineering.                                                                                         | M      |

**Exit gate:** slider keyboard-operable; every budget in [performance-guidelines.md](performance-guidelines.md) §3 met from a clean build; CSP report-only shipped with zero unexpected violations; the accessibility statement is true again.

> **Do 3.4 before 3.3.** Removing framer-motion lets the CSP drop `style-src 'unsafe-inline'`, so the
> policy you collect reports against is the one you actually want to enforce.

---

## Sprint 4 — Trust & authority · **runs in parallel, starts now**

Every item is **owner-gated**. None can be unblocked by code, and they gate more downstream value than
all three sprints above combined. **Start the conversation during Sprint 0, not after Sprint 3.**

| Priority | Ask                                                   | Unblocks                                                                                                                                                                                                                                               |
| -------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1**    | **Google Business Profile — verified**                | map pack, the review surface, entity corroboration. Nothing else comes close.                                                                                                                                                                          |
| **2**    | Street address — publish, or formally go address-free | `PostalAddress`, citations, GBP                                                                                                                                                                                                                        |
| **3**    | Social profile URLs                                   | `sameAs: []` — the **top GEO blocker**                                                                                                                                                                                                                 |
| **4**    | Decision on the five invented testimonials            | a live policy risk and a stop-ship flag                                                                                                                                                                                                                |
| **5**    | A named person + photo + bio                          | `/about/` (2.3), author attribution, the highest-trust element on any local site                                                                                                                                                                       |
| **6**    | Licence, insurance, warranty terms                    | claims currently asserted but unsourced — **✅ answered 2026-11-02/13** (business-facts §D, §K): insured; no licence or standard to name, so none is claimed; a 1-year warranty on the work and the equipment. A written warranty document is still 🔶 |
| **7**    | Real project photos with consent                      | case studies, the before/after gallery                                                                                                                                                                                                                 |

> **Status 2026-11-14:** row 6 is answered (above). Rows 1–5 and 7 are still open. The Google
> Business Profile is still unknown, there is no address decision, `sameAs` is `[]`, and the five
> invented testimonials still render on `/` and `/reviews/` (never in JSON-LD). There is no named
> person and no real project photo either. The 71 images installed on 2026-11-03 are AI renderings
> under the site-wide note (CLAUDE.md §15), and the before/after slider left with `/projects/` on
> 2026-11-02.

Track every answer in [business-facts.md](business-facts.md). **Nothing is written as fact until it
lands there.**

---

## The order, and why

```
Sprint 0  ──►  Sprint 1  ──►  Sprint 2  ──►  Sprint 3
 SHIP          schema         content        UX / perf / security
   │
   └──► Sprint 4 (owner) ────────────────────────────────────►  runs throughout
```

1. **Sprint 0 first** because 13 finished pages earning nothing is a larger loss than every open defect
   below it combined.
2. **Schema before content** because 1.1 and 1.2 change what search engines can parse, and fixing them
   after writing more content means re-auditing more pages.
3. **Content before UX** because AEO surface compounds with crawl cycles — the sooner an answer block
   is live, the sooner it can be cited.
4. **Sprint 4 throughout** because GBP verification has a lead time measured in weeks and gates the
   single largest local lever available.

## Standing rules

- **Deploying is a production mutation. Ask every time.** Pushing to `main` deploys nothing; CI is
  build-only. A green check has never meant "shipped" — Sprint 0 exists because of exactly that gap.
- **The full gate before every commit**, and a clean build (`rm -rf .next out`) before every measurement.
- **Never fabricate a business fact** to close a gap. Mark `TODO(confirm)`, add a `business-facts.md`
  row, and write around it.
- **`Review` / `AggregateRating` never ship unsourced**, regardless of the AEO argument for them.
