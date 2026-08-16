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

| #   | P         | Finding                                                                                                                                                                                                                                                                                                                 | Evidence                                                                                  |
| --- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1.1 | **P0** 🔧 | **`/service-areas/` and all ten city pages are unreachable from site chrome.** Absent from `NAV_LINKS`, from the footer's `quickLinks`, and from the homepage. Their only inbound edge is the hub's own list — and the hub is itself unreachable. **Eleven routes, ~39% of the site, receive no internal link equity.** | `lib/site.ts:64-71`, `components/layout/Footer.tsx:8-16`, `app/service-areas/page.tsx:50` |
| 1.2 | P2 🔧     | `app/sitemap.ts` `staticPaths` is a **hand-maintained** array. Service and city URLs are derived and safe; a new top-level route builds, exports and links fine while being silently absent from the sitemap.                                                                                                           | `app/sitemap.ts`                                                                          |
| 1.3 | P1 🔧     | `/construction/` and `/services/construction-guidance/` target the same head term, both indexable, same data, **no canonical relationship**. Cannibalisation on the site's most valuable query.                                                                                                                         | see `keyword-map.md` §7                                                                   |
| 1.4 | P3 🔧     | A raw `<a href>` without a trailing slash costs a 308 hop under `trailingSlash: true`.                                                                                                                                                                                                                                  | `components/layout/Footer.tsx:148`                                                        |
| 1.5 | P2 👤     | The live `robots.txt` is **Cloudflare's managed file**, not `app/robots.ts`. It blocks ClaudeBot, GPTBot and Google-Extended. Audit the wire, not the source.                                                                                                                                                           | `curl -sS https://visionsecurity.co.il/robots.txt`                                        |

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

| #   | P         | Finding                                                                                                                                                                                                                                                                              | Evidence                          |
| --- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| 3.1 | **P0** 🔧 | **All ten city pages are identical apart from the interpolated name.** Measured totals split into exactly two values — 434 words (one-word city names) and 441 (two-word names). The 7-word delta _is_ the name, repeated seven times. Nothing else differs. Textbook doorway pages. | `content-standards.md` §2         |
| 3.2 | P1 🔧     | **Every content page type is under its floor.** Homepage 733/800; services 236–320/450; cities 265–272/350; `/services/` 199/250; `/service-areas/` 139/250; `/about/` 294/500; `/construction/` 369/600. (Chrome ≈169 words, subtracted.)                                           | measured from `out/`              |
| 3.3 | P1 🔧     | No page opens with an extractable answer block. Service and city pages open with marketing framing.                                                                                                                                                                                  | `content-standards.md` §5         |
| 3.4 | P2 🔧     | **No editorial surface exists.** No `/guides/`, no articles, nothing that could earn a link or answer an informational query. The five FAQ questions are the obvious seeds.                                                                                                          | `/new-article`                    |
| 3.5 | P2 🔧     | "שירותים נוספים" picks siblings with `slice(0, 3)` on array order, so `access-control` and `infrastructure` receive **zero** sibling links while the first three services get five each. Those two are also among the thinnest pages.                                                | `app/services/[slug]/page.tsx:52` |

---

## §4 Structured data

| #   | P     | Finding                                                                                                                                                                                                                                                                                                                                | Evidence                       |
| --- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 4.1 | P2 🔧 | `BreadcrumbList` is absent from all three `/legal/*` pages. It reaches 24 of 29; `/` and `/404/` are correctly excluded, so these three are the real gap.                                                                                                                                                                              | `schema-graph.md` §2           |
| 4.2 | P2 🔧 | **`Service.areaServed` disagrees with the business node.** The business emits four `AdministrativeArea` nodes; each `Service` emits **one** whose `name` is the whole comma-joined coverage line — not the name of any administrative area. `serviceJsonLd()` doesn't pass `areaServed`, so the kit falls back to the manifest string. | `lib/structured-data.ts:23-29` |
| 4.3 | P2 🔶 | Business node lacks `description`, `image`/`logo`, `sameAs`, `address`. The first two are actionable now; the last two are blocked on business facts.                                                                                                                                                                                  | `schema-graph.md` §3           |
| 4.4 | — ✅  | `foundingDate: "2014"` **does** reach the graph.                                                                                                                                                                                                                                                                                       | verified                       |
| 4.5 | — ✅  | No `Review` / `AggregateRating` anywhere in the export. Keep it that way.                                                                                                                                                                                                                                                              | `grep` → empty                 |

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

| #   | P     | Finding                                                                                                                                                  | Evidence |
| --- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 6.1 | P2 👤 | Training crawlers (ClaudeBot, GPTBot, Google-Extended) blocked by the zone's managed `robots.txt`. Owner decision; state the trade-off, don't assume it. | §1.5     |
| 6.2 | P3 🔧 | No `public/llms.txt`. Cheap, unproven, and worth **nothing** while 6.1 stands — sequence accordingly.                                                    | —        |
| 6.3 | P1 🔧 | No answer blocks (§3.3) — the unit an assistant actually lifts.                                                                                          | —        |
| 6.4 | P3 🔧 | No `dateModified`, no author entity, no editorial surface. Nothing signals freshness.                                                                    | §3.4     |
| 6.5 | P2 🔧 | `FAQPage` duplication risk between `/construction/` and `/services/construction-guidance/`.                                                              | §1.3     |

---

## §7 E-E-A-T & trust

| #   | P         | Finding                                                                                                                                                                                                                                                                                                  | Evidence               |
| --- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 7.1 | **P0** 🔶 | **Five invented five-star testimonials ship live** on `/` and `/reviews/`, with invented customer names, under a `TODO(client): replace with real, verified Google reviews` comment. Correctly absent from JSON-LD — that is the only thing keeping this a trust problem rather than a policy violation. | `data/testimonials.ts` |
| 7.2 | P2 🔶     | No named human anywhere. `/about/` says "בפיקוח אישי של בעל החברה" — an owner who is never named.                                                                                                                                                                                                        | `business-facts.md` §B |
| 7.3 | P1 🔶     | No licence, insurance, certification or standards claim is recorded — the exact signals a cautious buyer checks before letting an installer into their home.                                                                                                                                             | `business-facts.md` §D |
| 7.4 | P2 🔶     | "צוות טכנאים מוסמך למתח נמוך" is asserted with no source. Certified by whom, to what?                                                                                                                                                                                                                    | `app/about/page.tsx`   |
| 7.5 | P2 🔶     | No warranty term, scope or exclusion published anywhere.                                                                                                                                                                                                                                                 | `business-facts.md` §D |
| 7.6 | P3 🔶     | `/projects/` presents work with no provenance, and the site ships no real photography.                                                                                                                                                                                                                   | `business-facts.md` §G |

---

## §8 Conversion

| #   | P     | Finding                                                                                                                                                                                                                                                                                                                                                            | Evidence                                                       |
| --- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| 8.1 | P3 ✅ | The Web3Forms key **is** configured and **does** reach the built bundle (verified: the key and `api.web3forms.com` both appear in `out/_next/static/chunks/`). Latent risk only: with **no** key the form _simulates_ success — visitor sees a thank-you, nobody receives anything. Keep this asserted whenever the manifest changes, since the failure is silent. | `site.config.json` `contact.formAccessKey`; verified in `out/` |
| 8.2 | P1 🔧 | Phone validation `^05\d-?\d{7}$` **rejects `+972` format and every business landline** — on a site whose flagship targets יזמים and קבלנים, who often submit an office number.                                                                                                                                                                                     | `components/forms/LeadForm.tsx:19`                             |
| 8.3 | P1 🔧 | All three form failure branches tell the visitor to call but render **no `tel:` or `wa.me` link**. A dead end at the moment of highest intent.                                                                                                                                                                                                                     | `LeadForm.tsx:74, :101, :105`                                  |
| 8.4 | P2 🔧 | No thank-you route, so no conversion pageview — and no success event fired either (§13.2). Submissions are invisible.                                                                                                                                                                                                                                              | —                                                              |
| 8.5 | P2 🔧 | `StickyContact` is mobile-only; desktop has no persistent WhatsApp or call affordance.                                                                                                                                                                                                                                                                             | `components/layout/StickyContact.tsx`                          |
| 8.6 | P2 🔶 | The "see our reviews on Google" CTA dead-ends into a search query.                                                                                                                                                                                                                                                                                                 | §5.2                                                           |
| 8.7 | P3 🔧 | `whatsappUrl()` accepts a custom message and **no call site uses it** — every entry point sends the same generic text instead of page context.                                                                                                                                                                                                                     | `lib/site.ts:54`                                               |

---

## §9 Navigation & internal linking

| #   | P         | Finding                                                                       | Evidence |
| --- | --------- | ----------------------------------------------------------------------------- | -------- |
| 9.1 | **P0** 🔧 | The `/service-areas/` island — see §1.1. Fix before any city-copy investment. |          |
| 9.2 | P2 🔧     | Array-order sibling links starve two services — see §3.5.                     |          |
| 9.3 | P2 🔧     | No service ↔ city cross-linking in either direction.                          |          |

---

## §10 Performance

| #    | P     | Finding                                                                                                                                                                                                                                                                                                     | Evidence                   |
| ---- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| 10.1 | P2 🔧 | **228 KB of webfonts across 11 woff2 files** — Rubik _and_ Heebo with Hebrew coverage. With zero raster images on the site, this is the dominant byte cost and the likely LCP driver.                                                                                                                       | `lib/fonts.ts`             |
| 10.2 | P3 🔧 | framer-motion is the largest chunk (173 KB raw / 53.6 kB gz) and reaches nearly every route through `Reveal`, for a fade-and-rise.                                                                                                                                                                          | `components/ui/Reveal.tsx` |
| 10.3 | P3 🔧 | `preconnect` to `imgquarry.com` that **nothing requests** — the kit's `mediaUrl`, `srcsetFor`, `preloadPropsFor` and `SiteImage` are all unused. Either use the pipeline or drop the hint. Note `ops/deploy-site.ps1`'s output gate **requires** the preconnect, so removing it fails the deploy by design. | `app/layout.tsx:64-66`     |
| 10.4 | — ✅  | No JS file over 1 MB; `out/` ≈ 5.2 MB; per-route JS 219 B.                                                                                                                                                                                                                                                  | verified                   |

---

## §11 Accessibility (WCAG 2.1 AA + IS 5568)

| #    | P     | Finding                                                                                                                                                                                                                                                                       | Evidence                                      |
| ---- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 11.1 | P1 🔧 | **`accent` (#06b6d4) is 2.5:1 on white — an AA failure for text** — though 6.3:1 on the navy. `accent-alt` (#f59e0b) is 2.2:1 on white, 7.2:1 on navy. Both are _surface_ colours; neither is body text on a light background. Audit every usage against its real background. | `app/globals.css`                             |
| 11.2 | P1 🔧 | The global `prefers-reduced-motion` block in `globals.css` **cannot reach framer-motion**, which animates via inline JS styles. Motion components must call `useReducedMotion()` themselves. The CSS creates a false sense of coverage.                                       | `app/globals.css`, `components/ui/Reveal.tsx` |
| 11.3 | P1 🔧 | `BeforeAfterSlider` must be operable by keyboard. A drag-only control is a 2.1.1 failure.                                                                                                                                                                                     | `components/sections/BeforeAfterSlider.tsx`   |
| 11.4 | P2 🔧 | The `bot_trap` honeypot must be hidden from assistive tech (`aria-hidden` + `tabindex="-1"`), not only visually — otherwise a screen-reader user fills it and is silently rejected.                                                                                           | `components/forms/LeadForm.tsx`               |
| 11.5 | P1 🔶 | `app/legal/accessibility/page.tsx` publicly declares IS 5568 + WCAG 2.0 AA conformance. If 11.1–11.4 stand, **the statement is not true** — a legal exposure in Israel, not just a content error.                                                                             | —                                             |
| 11.6 | — ✅  | `lang="he"`, `dir="rtl"` and the Hebrew skip link are present on every page; the RTL guard passes repo-wide.                                                                                                                                                                  | verified                                      |

---

## §12 Security

| #    | P     | Finding                                                                                                                                                                                                 | Evidence            |
| ---- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| 12.1 | P2 🔧 | **No CSP.** `public/_headers` ships four headers. A hash-based policy is unusually tractable here — the only inline script is the GTM bootstrap and the site loads no images. Start in `Report-Only`.   | `public/_headers`   |
| 12.2 | — ✅  | HSTS **is** present (`max-age=15552000`) — from the **Cloudflare zone**, not `_headers`. Always verify headers on the wire before reporting one missing.                                                | `curl -sSI`         |
| 12.3 | P3 🔧 | `lib/validation.ts` is **imported by nothing** and holds a second, looser phone regex than the one `LeadForm` uses inline. Two validators, one dead — a fix applied to the wrong one is a silent no-op. | `lib/validation.ts` |
| 12.4 | — ✅  | No secret is `NEXT_PUBLIC_*` or committed. The Web3Forms key and GTM id are public by design.                                                                                                           | verified            |
| 12.5 | P3 👤 | Cloudflare Email Address Obfuscation must stay **off** (it 404s `mailto:`). `EmailOff.tsx` is belt-and-braces.                                                                                          | `DEPLOYMENT.md`     |

---

## §13 Analytics & measurement

| #    | P     | Finding                                                                                                                                                                                                                                                                                                                                  | Evidence                                            |
| ---- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| 13.1 | P2 🔧 | **Only 9 `data-cta` attributes** (`header-call` ×2, `hero-call`, `sticky-call`, `sticky-whatsapp`, `footer-call`, `footer-whatsapp`, `contact-call`, `contact-whatsapp`) against **23** `TEL_HREF`/`whatsappUrl()` call sites in `app/` and `components/`. Most service- and city-page CTAs fire nothing and are invisible in reporting. | `grep -rho 'data-cta=' app components \| wc -l` → 9 |
| 13.2 | P1 🔧 | No success event on form submission, and no thank-you URL to count instead. Lead conversions are unmeasurable.                                                                                                                                                                                                                           | §8.4                                                |
| 13.3 | P3 🔧 | `GTM-KWGGH438` is fleet-shared; per-site GA4 routing lives in a container RegEx Table on `{{Page Hostname}}`. Assert `gtm.js?id=…` returns **200** whenever it changes — fabricated ids once cost this fleet 18 days of silence.                                                                                                         | `/tracking-analytics`                               |

---

## §14 Build & tooling

| #    | P     | Finding                                                                                                                                                                                                                   | Evidence                             |
| ---- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 14.1 | — ✅  | site-kit vendored; lockfile integrity now matches the hub tarball.                                                                                                                                                        | Phase 0.1                            |
| 14.2 | — ✅  | CI added, build-only, with export assertions.                                                                                                                                                                             | Phase 0.3                            |
| 14.3 | P3 🔧 | The RTL guard scans `app/`, `components/`, `content/` only — **`lib/` and `data/` are blind spots.** A Tailwind class in either slips past all three enforcement points.                                                  | `scripts/preflight-rtl-check.mjs:13` |
| 14.4 | P3 🔧 | `wrangler.jsonc` still declares a Workers static-assets config, and `DEPLOYMENT.md`'s lower half is Workers-era leftovers that contradict its own Pages framing. A stray `wrangler deploy` could take the site off Pages. | `wrangler.jsonc`, `DEPLOYMENT.md`    |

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
