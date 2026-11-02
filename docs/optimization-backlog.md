# Optimization backlog

Ranked register of everything found wrong, with evidence. Every agent in `.claude/agents/` audits
against the section that matches its remit.

**Audited 2026-08-16** against a clean build of the current tree (29 emitted routes, 28 sitemap URLs,
`out/` ≈ 5.2 MB). Findings are marked ✅ fixed · 🔧 actionable · 🔶 blocked on a business fact ·
👤 owner-only.

**Severity is about consequence, not effort.** P0 items are live liabilities.

---

## Phase 0 — shipped 2026-08-16 (built and gated, not yet deployed)

| #      | Change                                                                                   | Why                                                                                                                                                                                                                                                                                                                  |
| ------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1 ✅ | Re-resolved `@ishub/site-kit`, then **vendored** it at `vendor/ishub-site-kit-0.0.0.tgz` | The build was **failing**. `package-lock.json` pinned the July tarball's integrity hash, so npm restored from cache and ignored the newer hub tarball; `import { ogImageMeta }` would not compile. Vendoring also re-enables `ops/deploy-site.ps1`'s cache-buster (a no-op without `vendor/`) and makes CI possible. |
| 0.2 ✅ | Fixed the doubled brand suffix on `/about/`                                              | `app/about/page.tsx:13` set `title: "אודות וויז'ן סקיוריטי"` against a layout template of `%s \| ${SITE.name}`.                                                                                                                                                                                                      |
| 0.3 ✅ | Added `.github/workflows/ci.yml`, build-only                                             | Gate + export assertions on every push. Publishes nothing.                                                                                                                                                                                                                                                           |
| 0.4 ✅ | Prettier-formatted the repo                                                              | `format:check` is in the gate and was failing tree-wide.                                                                                                                                                                                                                                                             |
| 0.5 ✅ | Replaced the `.claude/` environment                                                      | 10 agents, 18 skills, 5 docs, Stop-hook formatter. `CLAUDE.md` no longer claims "SCAFFOLD ONLY" / Tailwind 3.4.                                                                                                                                                                                                      |

---

## §1 Technical SEO

| #   | P     | Finding                                                                                                                                                                                                                                                                                                                        | Evidence                                           |
| --- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| 1.1 | — ✅  | **Fixed 2026-08-17.** The cluster is now linked from `NAV_LINKS`, the footer `quickLinks`, the homepage `ServiceAreas` band, and an "איפה אנחנו מתקינים" block on every service page; city pages cross-link geographic neighbours (`nearby` in `data/cities.ts`). Verified: `out/index.html` links the hub and all ten cities. | `components/sections/ServiceAreas.tsx`             |
| 1.2 | P2 🔧 | `app/sitemap.ts` `staticPaths` is a **hand-maintained** array. Service and city URLs are derived and safe; a new top-level route builds, exports and links fine while being silently absent from the sitemap.                                                                                                                  | `app/sitemap.ts`                                   |
| 1.3 | — ✅  | **Fixed 2026-08-17.** `/construction/` is the canonical owner: the flagship service page canonicalises to it, leaves the sitemap, and drops its `Service`/`FAQPage` nodes. See `keyword-map.md` §7.                                                                                                                            | verified in `out/`                                 |
| 1.4 | — ✅  | Verified moot 2026-08-17: Next normalizes `<Link>` hrefs under `trailingSlash: true`, so every internal href in the emitted HTML already carries the slash; the one raw `<a>` (service-page related links) was converted to `Link`.                                                                                            | verified in `out/`                                 |
| 1.5 | P2 👤 | The live `robots.txt` is **Cloudflare's managed file**, not `app/robots.ts`. It blocks ClaudeBot, GPTBot and Google-Extended. Audit the wire, not the source.                                                                                                                                                                  | `curl -sS https://visionsecurity.co.il/robots.txt` |

---

## §2 On-page SEO

| #   | P     | Finding                                                                                                                                                                                       | Evidence                                 |
| --- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 2.1 | — ✅  | Doubled brand suffix on `/about/` — **fixed** (0.2), now asserted in CI.                                                                                                                      |                                          |
| 2.2 | P2 🔧 | `buildMetadata({ path })` defaults `path` to `""`, so a page that omits it emits a canonical pointing at the **homepage**. Compiles, ships, invisible until an audit. Add a lint or CI check. | `lib/seo.ts:22`                          |
| 2.3 | — ✅  | Every emitted page carries a self-referencing canonical.                                                                                                                                      | `grep -rL 'rel="canonical"' out` → empty |
| 2.4 | — ✅  | Exactly one `<h1>` on every route.                                                                                                                                                            | verified across all 29                   |
| 2.5 | P3 🔧 | No page has an OG image of its own; all inherit the manifest card. Acceptable, worth revisiting for the flagship.                                                                             | `app/layout.tsx`                         |

---

## §3 Content depth

| #   | P     | Finding                                                                                                                                                                                                                                                                                                                        | Evidence                  |
| --- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| 3.1 | — ✅  | **Fixed 2026-08-17.** City pages rebuilt on real substance: per-city answer block, building-stock section naming actual neighbourhoods, a local working note and 2 city FAQs (`data/cities.ts`). Measured: 418–463 unique words each (floor 350), 9 distinct totals across 10 pages — the two-value doorway signature is gone. | measured from `out/`      |
| 3.2 | P2 🔶 | **Largely fixed 2026-08-17.** Services 550–655 (floor 450), cities 418–463 (350), `/construction/` 674 (600), `/services/` 346 and `/service-areas/` 257 (250). Still under: `/about/` 300/500 — blocked on a named owner, credentials and warranty facts (business-facts §B, §D) — and the homepage at 775/800.               | measured from `out/`      |
| 3.3 | — ✅  | **Fixed 2026-08-17.** Every service page, the flagship page, both index pages and every city page open with a 40–60-word answer block under a question-form H2.                                                                                                                                                                | `content-standards.md` §5 |
| 3.4 | — ✅  | **Fixed 2026-08-24.** `/guides/` exists with four long-form guides (902–1045 unique words each), Article JSON-LD with the business entity as author, real dateModified in the sitemap, and in-copy links into services and the pricing page. Seeded exactly from the FAQ questions as planned.                                 | `data/guides.ts`          |
| 3.5 | — ✅  | **Fixed 2026-08-17.** Related services now come from the hand-curated `RELATED_SERVICES` relevance map (`data/services.ts`); every service receives inbound sibling links, with `infrastructure` linked from most (it is the substrate the rest run on).                                                                       | `getRelatedServices()`    |

---

## §4 Structured data

| #   | P     | Finding                                                                                                                                                                                                                          | Evidence                 |
| --- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| 4.1 | — ✅  | **Fixed 2026-08-17.** All three `/legal/*` pages emit `BreadcrumbList`; coverage is now 27 of 30 with only `/`, `/404/` and the noindex thank-you excluded.                                                                      | verified in `out/`       |
| 4.2 | — ✅  | **Fixed 2026-08-17.** `serviceJsonLd()` now overrides `areaServed` with the same four-`AdministrativeArea` array the business node emits; verified on every Service node in `out/`.                                              | `lib/structured-data.ts` |
| 4.3 | P2 🔶 | Partially fixed 2026-08-17: the business node now carries a Hebrew `description` (verified facts only) and `image` (the manifest OG asset via the Cloudflare pipeline). `sameAs` and `address` remain blocked on business facts. | `lib/structured-data.ts` |
| 4.4 | — ✅  | `foundingDate: "2014"` **does** reach the graph.                                                                                                                                                                                 | verified                 |
| 4.5 | — ✅  | No `Review` / `AggregateRating` anywhere in the export. Keep it that way.                                                                                                                                                        | `grep` → empty           |

---

## §5 Local SEO

| #   | P     | Finding                                                                                                                                                                                                                       | Evidence                |
| --- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| 5.1 | P1 🔶 | **No street address anywhere in the manifest**, so `LocalBusiness` carries no `PostalAddress`. The hard cap on local-SEO strength for a business that enters homes and building sites.                                        | `business-facts.md` §A1 |
| 5.2 | P1 🔶 | `schema.sameAs` is `[]`; Facebook and Instagram are empty strings; `SITE.social.googleReviews` is a `google.com/search?q=…` **query URL**, so the "reviews on Google" CTA dead-ends. Nothing external corroborates any claim. | `lib/site.ts:42-47`     |
| 5.3 | P2 🔧 | Two coverage lists that don't reconcile: `SITE.serviceAreas` (four regions → `areaServed`) versus `data/cities.ts` (ten cities with pages).                                                                                   | `business-facts.md` §F  |
| 5.4 | P1 👤 | Google עסק שלי status unknown. For a service-area business this is the single biggest local lever, and it must match the site exactly.                                                                                        | —                       |

---

## §6 AEO / GEO

| #   | P     | Finding                                                                                                                                                                                                               | Evidence                 |
| --- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| 6.1 | P2 👤 | Training crawlers (ClaudeBot, GPTBot, Google-Extended) blocked by the zone's managed `robots.txt`. Owner decision; state the trade-off, don't assume it.                                                              | §1.5                     |
| 6.2 | — ✅  | **Fixed 2026-08-24.** `public/llms.txt` ships — a Markdown map of services, solutions, guides, pricing, coverage and contact, verified facts only. Its value still gates on the zone AI-crawler policy (§6.1, owner). | `public/llms.txt`        |
| 6.3 | — ✅  | **Fixed 2026-08-17** — see §3.3. Answer blocks on all service, city, index and flagship pages.                                                                                                                        | —                        |
| 6.4 | P3 🔶 | Partially fixed 2026-08-24: guides carry datePublished/dateModified (real dates, also in the sitemap) and an Organization author. A **named person** as author remains blocked on business-facts §B.                  | `lib/structured-data.ts` |
| 6.5 | — ✅  | **Fixed 2026-08-17.** The flagship service page no longer emits `FAQPage`; `/construction/` is the single owner of that FAQ set.                                                                                      | §1.3                     |

---

## §7 E-E-A-T & trust

| #   | P         | Finding                                                                                                                                                                                                                                                                                                  | Evidence               |
| --- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 7.1 | **P0** 🔶 | **Five invented five-star testimonials ship live** on `/` and `/reviews/`, with invented customer names, under a `TODO(client): replace with real, verified Google reviews` comment. Correctly absent from JSON-LD — that is the only thing keeping this a trust problem rather than a policy violation. | `data/testimonials.ts` |
| 7.2 | P2 🔶     | No named human anywhere. `/about/` says "בפיקוח אישי של בעל החברה" — an owner who is never named.                                                                                                                                                                                                        | `business-facts.md` §B |
| 7.3 | P1 🔶     | No licence, insurance, certification or standards claim is recorded — the exact signals a cautious buyer checks before letting an installer into their home.                                                                                                                                             | `business-facts.md` §D |
| 7.4 | P2 🔶     | "צוות טכנאים מוסמך למתח נמוך" is asserted with no source. Certified by whom, to what?                                                                                                                                                                                                                    | `app/about/page.tsx`   |
| 7.5 | P2 🔶     | No warranty term, scope or exclusion published anywhere.                                                                                                                                                                                                                                                 | `business-facts.md` §D |
| 7.6 | P3 ✅     | `/projects/` is a 301 to `/gallery/` (2026-11-02); renderings sit under one note. Real photography still wanted.                                                                                                                                                                                         | `business-facts.md` §G |

---

## §8 Conversion

| #   | P     | Finding                                                                                                                                                                                                                                                                                                                                                            | Evidence                                                       |
| --- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| 8.1 | P3 ✅ | The Web3Forms key **is** configured and **does** reach the built bundle (verified: the key and `api.web3forms.com` both appear in `out/_next/static/chunks/`). Latent risk only: with **no** key the form _simulates_ success — visitor sees a thank-you, nobody receives anything. Keep this asserted whenever the manifest changes, since the failure is silent. | `site.config.json` `contact.formAccessKey`; verified in `out/` |
| 8.2 | — ✅  | **Fixed 2026-08-17.** Validation moved to `lib/validation.ts` (`isValidIsraeliPhone`) and now accepts mobiles, landlines (02/03/04/08/09), 07x VoIP and `+972` variants, normalising spaces/hyphens/dots first. Field label updated to טלפון (נייד או קווי).                                                                                                       | `lib/validation.ts`                                            |
| 8.3 | — ✅  | **Fixed 2026-08-17.** The error state now renders tagged call + WhatsApp escape hatches (`form-error-call`, `form-error-whatsapp`), the WhatsApp link carrying a context message.                                                                                                                                                                                  | `components/forms/LeadForm.tsx`                                |
| 8.4 | — ✅  | **Fixed 2026-08-17.** Successful submits redirect to `/contact/thank-you/` (noindex, excluded from the sitemap) — a countable conversion pageview on top of the existing `lead_submit` event. The page offers a WhatsApp continuation with a context message.                                                                                                      | `app/contact/thank-you/page.tsx`                               |
| 8.5 | P2 🔧 | `StickyContact` is mobile-only; desktop has no persistent WhatsApp or call affordance.                                                                                                                                                                                                                                                                             | `components/layout/StickyContact.tsx`                          |
| 8.6 | P2 🔶 | The "see our reviews on Google" CTA dead-ends into a search query.                                                                                                                                                                                                                                                                                                 | §5.2                                                           |
| 8.7 | P3 🔧 | Partially addressed 2026-08-17: the form-error and thank-you links now pass context messages. Page-level CTAs (sticky bar, footer, lead section) still send the generic default.                                                                                                                                                                                   | `lib/site.ts`                                                  |

---

## §9 Navigation & internal linking

| #   | P    | Finding                                                                                                                                                                                 | Evidence |
| --- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 9.1 | — ✅ | **Fixed 2026-08-17** — see §1.1.                                                                                                                                                        |          |
| 9.2 | — ✅ | **Fixed 2026-08-17** — see §3.5.                                                                                                                                                        |          |
| 9.3 | — ✅ | **Fixed 2026-08-17.** Every service page links all ten city pages; city pages link their geographic neighbours and the hub. Deeper contextual cross-links arrive with the Phase 2 copy. |          |

---

## §10 Performance

| #    | P     | Finding                                                                                                                                                                                                                                                                                                                                                | Evidence                   |
| ---- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| 10.1 | P2 🔧 | **228 KB of webfonts across 11 woff2 files** — Rubik _and_ Heebo with Hebrew coverage. Page images are budgeted separately (CLAUDE.md §15); this is the dominant byte cost and the likely LCP driver.                                                                                                                                                  | `lib/fonts.ts`             |
| 10.2 | — ✅  | **Fixed 2026-08-30, and the finding was partly wrong.** framer-motion was removed (`Reveal` is now IntersectionObserver + a CSS transition), taking total JS from 1018 KB to 756 KB raw. But it was **never the largest chunk** — that is react-dom, 168.8 KB / 52.5 KB gz, still present. Verify chunk contents before attributing size to a library. | `components/ui/Reveal.tsx` |
| 10.3 | P3 🔧 | `preconnect` to `imgquarry.com` that **nothing requests** — the kit's `mediaUrl`, `srcsetFor`, `preloadPropsFor` and `SiteImage` are all unused. Either use the pipeline or drop the hint. Note `ops/deploy-site.ps1`'s output gate **requires** the preconnect, so removing it fails the deploy by design.                                            | `app/layout.tsx:64-66`     |
| 10.4 | — ✅  | No JS file over 1 MB; `out/` ≈ 5.2 MB; per-route JS 219 B.                                                                                                                                                                                                                                                                                             | verified                   |

---

## §11 Accessibility (WCAG 2.1 AA + IS 5568)

| #    | P    | Finding                                                                                                                                                                                                                                                                                                                                                              | Evidence                                      |
| ---- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 11.1 | — ✅ | **Audited 2026-08-30 — no failure found.** All **52** `text-accent` usages sit on navy or a navy-derived translucent layer, never on white. Composited ratios: 6.40:1 on `primary`, 7.36:1 on the Hero gradient stop, 4.88:1 on `bg-accent/15`, 4.75:1 on `bg-white/10`. Lowest passes AA body text. The "surface colour, never text on white" rule held everywhere. | `app/globals.css`                             |
| 11.2 | — ✅ | **Fixed 2026-08-30.** framer-motion is gone, so the global `prefers-reduced-motion` block in `globals.css` genuinely covers the only animation on the site, plus an explicit `[data-reveal]` reset.                                                                                                                                                                  | `app/globals.css`, `components/ui/Reveal.tsx` |
| 11.3 | — ✅ | **Fixed 2026-08-30 — and this row was misdiagnosed.** It was always a native `<input type="range">`, i.e. keyboard-operable. The real defect was `appearance-none` removing the focus ring with no replacement (**2.4.7**), a "drag to compare" hint, and an `aria-label` announcing "50". All three fixed.                                                          | `components/sections/BeforeAfterSlider.tsx`   |
| 11.4 | — ✅ | **Verified 2026-08-30 in the emitted HTML.** The wrapper carries `aria-hidden="true"` and the input `tabindex="-1"`, so a screen-reader user can neither reach nor fill it. (`autoComplete` emits camelCase, which is fine — HTML attribute names are case-insensitive and parse as `autocomplete`.)                                                                 | `components/forms/LeadForm.tsx`               |
| 11.5 | — ✅ | **Resolved 2026-08-30.** 11.1–11.4 are all closed, so the public IS 5568 / WCAG declaration is true again. Re-verify it whenever a conformance defect is opened — the statement is a trust claim and a legal one, not boilerplate.                                                                                                                                   | —                                             |
| 11.6 | — ✅ | `lang="he"`, `dir="rtl"` and the Hebrew skip link are present on every page; the RTL guard passes repo-wide.                                                                                                                                                                                                                                                         | verified                                      |

---

## §12 Security

| #    | P     | Finding                                                                                                                                                                                                                                   | Evidence            |
| ---- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| 12.1 | — ✅  | **Shipped Report-Only 2026-08-30** in `public/_headers`, with a real sha256 for the inline GTM bootstrap (identical across all 43 pages) and a CI assertion that the hash still matches. Promote to enforcing after a full traffic cycle. | `public/_headers`   |
| 12.2 | — ✅  | HSTS **is** present (`max-age=15552000`) — from the **Cloudflare zone**, not `_headers`. Always verify headers on the wire before reporting one missing.                                                                                  | `curl -sSI`         |
| 12.3 | — ✅  | **Fixed 2026-08-17.** `lib/validation.ts` rewritten as the single validator and imported by `LeadForm`; the inline regex is gone.                                                                                                         | `lib/validation.ts` |
| 12.4 | — ✅  | No secret is `NEXT_PUBLIC_*` or committed. The Web3Forms key and GTM id are public by design.                                                                                                                                             | verified            |
| 12.5 | P3 👤 | Cloudflare Email Address Obfuscation must stay **off** (it 404s `mailto:`). `EmailOff.tsx` is belt-and-braces.                                                                                                                            | `DEPLOYMENT.md`     |

---

## §13 Analytics & measurement

| #    | P     | Finding                                                                                                                                                                                                                                                                   | Evidence                               |
| ---- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| 13.1 | — ✅  | **Fixed 2026-08-17.** Every `tel:`/`wa.me` call site is tagged (23 attributes): chrome (`header/hero/sticky/footer/contact-*`), per-service (`service-{slug}-call`, `-sidebar-call`), per-city (`city-{slug}-call`), `construction-call`, form-error and thank-you pairs. | `grep -rho 'data-cta=' app components` | wc -l` → 9 |
| 13.2 | P1 🔧 | No success event on form submission, and no thank-you URL to count instead. Lead conversions are unmeasurable.                                                                                                                                                            | §8.4                                   |
| 13.3 | P3 🔧 | `GTM-KWGGH438` is fleet-shared; per-site GA4 routing lives in a container RegEx Table on `{{Page Hostname}}`. Assert `gtm.js?id=…` returns **200** whenever it changes — fabricated ids once cost this fleet 18 days of silence.                                          | `/tracking-analytics`                  |

---

## §14 Build & tooling

| #    | P     | Finding                                                                                                                                                                                                                                                                                                     | Evidence                             |
| ---- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 14.1 | — ✅  | site-kit vendored; lockfile integrity now matches the hub tarball.                                                                                                                                                                                                                                          | Phase 0.1                            |
| 14.2 | — ✅  | CI added, build-only, with export assertions.                                                                                                                                                                                                                                                               | Phase 0.3                            |
| 14.3 | P3 🔧 | The RTL guard scans `app/`, `components/`, `content/` only — **`lib/` and `data/` are blind spots.** A Tailwind class in either slips past all three enforcement points.                                                                                                                                    | `scripts/preflight-rtl-check.mjs:13` |
| 14.4 | — ✅  | **Fixed 2026-08-30.** `wrangler.jsonc` now declares `pages_build_output_dir` and is a valid Pages config. Removes the deploy warning (seen live in the 2026-08-30 log) and makes a bare `wrangler deploy` refuse rather than push the site off Pages. `DEPLOYMENT.md`'s Workers-era section is still stale. | `wrangler.jsonc`, `DEPLOYMENT.md`    |

---

## Phased roadmap

**Phase 1 — stop the bleeding (P0).** Nothing else pays off until these are done.

1. §1.1 / §9.1 — link `/service-areas/` and the ten city pages into nav, footer and homepage.
2. §8.2 / §8.3 — the phone regex rejects landlines and `+972`, and every form failure branch dead-ends
   with no `tel:` link. Both bite at peak intent.
3. §7.1 — decide the testimonials: real quotes, or remove. **Never** into JSON-LD.
4. §3.1 — either deepen the ten city pages past the doorway test or cut them to the few that can be
   made real.

**Phase 2 — make the pages worth ranking (P1).**
§3.2 depth · §3.3 answer blocks · §8.2 and §8.3 form fixes · §11.1–11.3 and §11.5 accessibility ·
§1.3 resolve the `/construction/` conflict · §5.1, §5.2, §5.4 with the owner.

**Phase 3 — compound (P2).**
§3.4 the `/guides/` surface · §4.1 and §4.2 schema · §13.1–13.2 measurement · §12.1 CSP ·
§3.5 and §9.3 linking · §10.1 fonts.

**Phase 4 — hygiene (P3).**
§1.4 · §6.2 · §10.2 · §10.3 · §12.3 · §14.3 · §14.4.

**Owner decisions, in parallel and blocking a lot:** the address (§5.1), Google עסק שלי (§5.4),
licence and insurance (§7.3), warranty terms (§7.5), the AI-crawler policy (§6.1), and what to do
about the testimonials (§7.1).
