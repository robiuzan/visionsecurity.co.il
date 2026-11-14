# CLAUDE.md — וויז'ן סקיוריטי (visionsecurity.co.il) project rulebook

> The operating manual for any AI agent (and human) working in this repo. Project rules here
> **override** global defaults. When this file and the code disagree, fix the code. When this file and
> `Israeli services sites/roster/sites/visionsecurity.json` disagree about a business fact, **the
> roster wins**.

---

## 1. Business context

- **Business:** וויז'ן סקיוריטי / Vision Security — security cameras, alarm systems, intercom,
  access control, low-voltage infrastructure, and a flagship **construction-phase project
  management** service (ליווי פרויקטים ואבטחה בבנייה).
- **Founded:** 2014. **Phone (click-to-call):** `055-6601006` · WhatsApp same number ·
  `info@visionsecurity.co.il`.
- **Hours:** א׳–ה׳ 08:00–18:00, ו׳ 08:00–13:00, plus a **24/7 emergency service** (owner,
  2026-11-13; `EMERGENCY_LINE` in `lib/site.ts`). Insured and a free site survey: business-facts §K.
- **Coverage:** מרכז הארץ, גוש דן, השרון, ושירות ארצי בתיאום. 6 service pages, 10 city pages.
- **Audience:** homeowners, businesses, ועדי בתים, and — for the flagship — יזמים, קבלנים and
  מנהלי עבודה.
- **Core promise:** the system is _planned_ rather than patched on — infrastructure specified before
  the walls close, one spec and one project manager from planning to handover. "שקט נפשי".
- **Conversion goals, in order:** (1) phone call, (2) WhatsApp, (3) lead form.

> ⚠️ **There is no street address anywhere in the manifest**, `schema.sameAs` is `[]`, and
> `SITE.social.facebook` / `.instagram` are empty strings. Several on-site claims are not yet
> substantiated — see [docs/business-facts.md](docs/business-facts.md). **Never present an
> unconfirmed value as fact.**

---

## 2. Golden rules

1. **Never fabricate a business fact.** Years in business, prices, warranty terms, licences,
   insurance, ratings, reviews, certifications, customer names. If it is not in the roster manifest,
   `lib/site.ts`, or `data/*.ts`, mark it `// TODO(confirm)` and add a row to
   [docs/business-facts.md](docs/business-facts.md). Fabricated reviews or ratings are a Google
   policy violation, not merely a style problem. A rendering under the §15 note is not a business
   fact; a sentence that turns it into one is.
2. **`data/testimonials.ts` currently holds five invented five-star testimonials** carrying a
   `TODO(client): replace with real, verified Google reviews` comment. They render live on `/` and
   `/reviews/`. They are **not** in the JSON-LD graph and **must never be put there** — that is the
   line between a content problem and a policy violation. Do not add more, do not add ratings, do not
   wire `aggregateRating`.
3. **Never edit `site.config.json` directly.** It is synced downstream from
   `Israeli services sites/roster/sites/visionsecurity.json`. Edit the roster, then sync. The file
   says so in its own `_comment`.
4. **Pushing to `main` does not deploy.** `.github/workflows/ci.yml` is **build-only**: it runs the
   gate and asserts the export, and publishes nothing. Production is a `wrangler` direct upload to
   Cloudflare Pages — see §10. A green check has never meant "shipped".
5. **Physical direction utilities are banned and mechanically enforced.** See §6. The guard runs in
   three places and will block your commit.
6. **Business facts come from `lib/site.ts`, never hardcoded in components.** Import `SITE`,
   `manifest`, `TEL_HREF`, `whatsappUrl()`, `NAV_LINKS`, `BRANDS`, and the copy constants:
   `TRUST_FACTS` + `trustFactText()` (the only trust claims a component may show),
   `EMERGENCY_LINE`, `NATIONWIDE_LINE`, `CORE_AREAS_LINE`, `IN_CORE_AREAS`, `IN_AREA`. Every link
   to a service goes through `serviceHref()` in `lib/utils.ts` (the flagship's is `/construction/`).
7. **No page ships under the content bar in [docs/content-standards.md](docs/content-standards.md).**
   A city page a find-and-replace could regenerate is a doorway page.
8. **Never edit generated or vendored output** — `node_modules/`, `.next/`, `out/`, `next-env.d.ts`.
9. **A GTM snippet in the HTML proves nothing.** Whenever the container id changes, assert
   `https://www.googletagmanager.com/gtm.js?id=GTM-KWGGH438` returns **200**.
10. **Commit automatically once the gate passes** (§9). Do not leave finished work uncommitted.
    **Push and deploy still require an explicit ask** — those are outward-facing.

---

## 3. Stack

Next.js **14.2** App Router · React **18** · TypeScript strict (**`noUncheckedIndexedAccess` is on**) ·
Tailwind **v4** (CSS-first `@theme` in `app/globals.css` — **there is no `tailwind.config.ts`**) ·
`lucide-react` · `clsx` + `tailwind-merge` via `cn()` · `@ishub/site-kit`. No animation library:
`framer-motion` was removed on 2026-08-30, and `Reveal` is a CSS transition.
Flat layout (no `src/`), path alias `@/* -> ./*`. Fonts Rubik (headings) / Heebo (body) via
`next/font` in `lib/fonts.ts`.

**`next.config.mjs` — the constraints that shape everything:**

```js
output: "export",          // static HTML into out/
trailingSlash: true,       // every URL ends in /
images: { unoptimized: true },
transpilePackages: ["@ishub/site-kit"],
```

**Static export forbids** `headers()`, `redirects()`, `rewrites()`, middleware, API routes, ISR and
server actions. Response headers come from `public/_headers` at the Cloudflare edge; redirects from
`public/_redirects`. If a task seems to need a forbidden API, the answer is at the edge, not in Next.

> **The site-kit staleness trap — this bit once, on 2026-08-16.** `@ishub/site-kit` is a `file:`
> tarball. It used to point **straight at the hub**
> (`file:../Israeli services sites/packages/site-kit/…`), which had three consequences: npm cached the
> extract by the integrity hash in `package-lock.json` and ignored a newer tarball on disk;
> `ops/deploy-site.ps1`'s `Update-VendoredKit` cache-buster was a **no-op**; and CI was impossible,
> because the path resolves outside the repo. The lock pinned the _July_ tarball, so
> `import { ogImageMeta } from "@ishub/site-kit"` failed to compile even after deleting
> `node_modules/@ishub` and reinstalling.
>
> It is now **vendored at `vendor/ishub-site-kit-0.0.0.tgz`**, matching the rest of the fleet, so the
> install is self-contained and the deploy script's cache-buster works here.
>
> To take a new kit build: `powershell -File "…/ops/bump-site-kit.ps1" -Confirm` (copies the fresh
> tarball into `vendor/`), then `npm install` and check the lock's `integrity` actually changed.
> **Symptom to recognise:** a kit export that exists in the hub source is reported "not exported" at
> build time. That is a stale install, not a code error.

---

## 4. Layout

```
app/
  layout.tsx              # metadata + title template, fonts, GTM, <html lang="he" dir="rtl">
  page.tsx                # homepage
  sitemap.ts robots.ts manifest.ts    # /sitemap.xml, /robots.txt, /manifest.webmanifest
  favicon.ico icon.png apple-icon.png # the favicon set — the logo's shield mark (assets/brand/README.md)
  not-found.tsx           # 404
  services/               # index + [slug] — 6 services, ENGLISH slugs
  service-areas/          # index + [city] — 10 cities, ENGLISH slugs
  solutions/              # index + [slug] — 6 property-type pages (growth-plan §3.2)
  guides/                 # index + [slug] — long-form guides, Article JSON-LD (§3.3)
  pricing/                # cost-driver explainer — no prices until business-facts §E confirms (§3.1)
  gallery/                # §15: hand-written; the renderings, the gallery note. /projects/ is a 301 to it
  construction/ about/ reviews/ faq/ contact/
  legal/privacy/ legal/accessibility/ legal/terms/
components/
  ui/         Button Container Prose Reveal JsonLd EmailOff ServiceIcon StarRating Section
              TrustStrip (the TRUST_FACTS strip in a dark header band)
  sections/   Hero TrustBar ServicesGrid ServiceCard FlagshipSpotlight HowItWorks ServiceAreas
              SolutionsBand ServiceBuyerBlocks (the service-page buyer blocks) Testimonials
              FaqAccordion LeadCaptureSection PageHeader Breadcrumbs
  images/     Figure FigurePair FieldStrip TeamTeaser — §15; the only way a content image renders
  layout/     Navbar Footer StickyContact
  forms/      LeadForm
  live/       Live.tsx — the fleet live-kit's bar, card and updates strip (§14)
data/         services.ts (6) cities.ts (10) solutions.ts (6) guides.ts (10) faqs.ts process.ts testimonials.ts
              gallery.ts (the /gallery/ rows) team-band.ts (the homepage band beside the team figure)
lib/
  site.ts             # ⭐ NAP, SITE, TEL_HREF, whatsappUrl(), NAV_LINKS, BRANDS, BRAND + the copy
                      #   constants TRUST_FACTS, trustFactText(), EMERGENCY_LINE, NATIONWIDE_LINE,
                      #   CORE_AREAS_LINE, IN_CORE_AREAS, IN_AREA (§5)
  brand.ts            # the logo (static import) + its alt — Navbar and Footer; not a §15 image
  seo.ts              # buildMetadata() — canonical + OG (+ the brand og:image on every page)
  structured-data.ts  # JSON-LD builders wrapping @ishub/site-kit/seo
  images.ts           # §15: the manifest accessor — imageFor, imagesFor, stripFor, thumbsFor, leadSlotOf
  inline-links.tsx    # [text](/path/) links inside data/*.ts prose; malformed link markup fails the build
  utils.ts            # cn(), serviceHref() — the one URL of each service (the flagship's is /construction/)
  types.ts validation.ts fonts.ts
scripts/preflight-rtl-check.mjs      # the RTL guard
scripts/link-graph-check.mjs         # the link-graph gate — last in postbuild, `npm run links:check` (§9)
scripts/answer-block-check.mjs scripts/faq-duplication-check.mjs   # CI steps (answer blocks, one FAQ owner)
scripts/doorway-check.mjs            # the doorway test for the city pages (§13) — run by hand after a build
scripts/csp-live-hashes.mjs          # §14: writes and checks the live scripts' CSP hashes in public/_headers
scripts/images/       # §15: check-images-out.mjs (the gate) · images-status.mjs · images-dev.mjs · lib/
content/images/       # §15: manifest.json (toolkit-written) · notice.json (the note) · plan.json (the slots)
public/images/        # §15: approved files only, written by the toolkit's install; _candidates/ gitignored
assets/brand/         # the owner's logo files (originals/) + the derived header/footer logo; README says how
public/brand/         # logo-on-light.png — the JSON-LD business logo (assets/brand/README.md); not a §15 image
public/icons/         # web-app manifest icons (192, 512, maskable 512)
public/llms.txt       # hand-maintained map for answer engines; CI fails a URL it lists that the export lacks
content/live/         # §14: _campaigns.mjs + _updates.mjs (edit) · _calendar*.json (locked)
live.config.mjs       # §14: calm / no-card pages, this site's ⛔ claim stems
lib/live/ scripts/live/ public/assets/live.js   # §14: fleet live-kit copies — byte-locked
site.config.json      # SiteManifest — SYNCED FROM THE ROSTER, do not edit here
docs/                 # the acceptance bars every agent cites
docs/manifest-assumptions.md   # GENERATED by the hub's manifest sync from the roster — never edit by hand
```

Place by responsibility: reusable presentation primitive → `ui/`; page section → `sections/`;
structural chrome → `layout/`; form → `forms/`.

---

## 5. Data flow & source of truth

```
Israeli services sites/roster/sites/visionsecurity.json   ← EDIT HERE for NAP/brand/schema/analytics
        │  (ops sync)
        ▼
site.config.json  (SiteManifest)                         ← never edit directly
        │
        ▼
lib/site.ts        manifest · SITE · TEL_HREF · whatsappUrl() · NAV_LINKS · BRANDS · BRAND
                   TRUST_FACTS · trustFactText() · EMERGENCY_LINE · NATIONWIDE_LINE
                   CORE_AREAS_LINE · IN_CORE_AREAS · IN_AREA
        │
        ├── data/services.ts · solutions.ts · guides.ts · cities.ts · faqs.ts · process.ts · testimonials.ts
        │
        ├── lib/seo.ts            buildMetadata()
        ├── lib/structured-data.ts localBusinessJsonLd · serviceJsonLd · solutionJsonLd · collectionPageJsonLd
        │                          faqPageJsonLd · breadcrumbJsonLd · articleJsonLd
        ├── lib/utils.ts          serviceHref() — every service link (the flagship's is /construction/)
        ▼
app/**/page.tsx  →  components/**
```

**Identity and NAP go up the chain to the roster; wording goes in `data/*.ts`; layout goes in
components.** A phone number or service name typed into a component is a bug. So is a retyped trust
fact or area phrase: `TRUST_FACTS` / `trustFactText()` hold the confirmed trust claims,
`EMERGENCY_LINE` the 24/7 line, `IN_AREA` / `IN_CORE_AREAS` the areas' ב-forms («בשרון», never
«בהשרון»). `CORE_AREAS_LINE` is a bare list and `NATIONWIDE_LINE` a way of working, not a place —
never put a ב in front of either.

Note this site wraps the shared kit rather than calling it directly: use `lib/seo.ts` and
`lib/structured-data.ts`, **not** `@ishub/site-kit/seo`.

---

## 6. RTL & localization — NON-NEGOTIABLE, AND ENFORCED

- `<html lang="he" dir="rtl">` is set in `app/layout.tsx`. Do not remove it.
- Israeli formats: phone `055-6601006`, currency `₪`, dates `dd/mm/yyyy`.
- **Logical Tailwind utilities ONLY:** `ps-*`/`pe-*`, `ms-*`/`me-*`, `start-*`/`end-*`,
  `text-start`/`text-end`, `rounded-s-*`/`rounded-e-*`, `border-s-*`/`border-e-*`,
  `space-x-* space-x-reverse`.
  **BANNED:** `pl-* pr-* ml-* mr-* left-* right-* text-left text-right rounded-l-* rounded-r-*
border-l-* border-r-*`.
- Let `dir="rtl"` mirror flex/grid — don't force `flex-row-reverse` except to wrap an LTR island.
- Latin/LTR snippets inside Hebrew (phone, email, URL) get `dir="ltr"`.
- Hebrew abbreviations use גרש `׳` and גרשיים `״`, not straight ASCII quotes.
- Keep user-facing strings Hebrew. Don't mix languages mid-sentence.

**Three enforcement points, all running `scripts/preflight-rtl-check.mjs`:**

| Where                             | Trigger                                   |
| --------------------------------- | ----------------------------------------- |
| `npm run preflight`               | manual / CI                               |
| `.githooks/pre-commit`            | every commit (`core.hooksPath=.githooks`) |
| `.claude/hooks/preflight-rtl.mjs` | PostToolUse, after every Write/Edit       |

The guard scans `app/`, `components/`, `content/` only — **`lib/` and `data/` are not covered**, so
review those by eye. See the `hebrew-rtl` skill for the full rule set.

---

## 7. Code style

- **TypeScript strict. Zero `any`** — use `unknown` + narrowing. No non-null `!` to silence the
  compiler. `noUncheckedIndexedAccess` means indexed reads are `T | undefined`; narrow them.
- **RSC by default.** Add `"use client"` only for state, effects, or browser APIs. Keep client
  components small and leaf-level.
- Imports use the `@/*` alias. No `../../..` chains.
- Compose conditional classes with `cn()` from `@/lib/utils`.
- Tailwind utilities only, **mobile-first**. Use the `@theme` tokens (`primary`, `secondary`,
  `accent`, `accent-alt`, `font-heading`, `font-body`) — **never hardcode brand hex in components**.
- Components PascalCase; utilities camelCase.
- Honor `prefers-reduced-motion` — `Reveal` is a CSS transition that the global block in
  `app/globals.css` covers; any future JS animation must check it itself.

---

## 8. SEO, schema, accessibility

- **One `<h1>` per page**, matched to search intent. Everything else `<h2>`/`<h3>`, no skipped levels.
- **Titles:** `app/layout.tsx` sets `template: "%s | ${SITE.name}"`. A page's own `title` must
  therefore **never append the brand again**. `app/about/page.tsx` once did
  (`"אודות וויז'ן סקיוריטי"` → `"אודות וויז'ן סקיוריטי | וויז'ן סקיוריטי"`); fixed 2026-08-16 — it
  sets `title: "אודות"` — and CI fails any doubled suffix. See the `seo-metadata` skill.
- **Canonicals:** self-referencing, trailing slash, byte-identical to the `sitemap.xml` `<loc>`.
- **`app/sitemap.ts` `staticPaths` is hand-maintained.** A new static route builds fine and is
  absent from the sitemap; the local gate does not notice, CI's sitemap-parity step (and the
  `qa-build-gate` skill) does. Service, city, solution and guide routes are derived and safe.
- **JSON-LD** via `lib/structured-data.ts`. Target graph: [docs/schema-graph.md](docs/schema-graph.md).
  `Review`/`AggregateRating` ship **only** when sourced — see Golden Rule 2. The business node is a
  `HomeAndConstructionBusiness` (roster `schema.type`, since 2026-11-14) with no address, so
  Google's Rich Results Test reports `address` missing — expected until business-facts §A1 is
  answered. Never invent one.
- **Accessibility:** WCAG 2.1 AA + Israeli Standard **IS 5568**. Contrast ≥ 4.5:1, keyboard
  navigable, visible focus, semantic landmarks. `app/legal/accessibility/page.tsx` must stay truthful.
- **Lead form:** honeypot (`bot_trap`), no PII in `dataLayer`, no secrets in `NEXT_PUBLIC_*`. The
  Web3Forms access key is public by design and comes from the manifest.

---

## 9. Build gate

```
npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build
```

`npm run gate` runs all five. `npm run build` wraps `next build` in gates: `prebuild` runs the
live-kit checks and writes the CSP hashes (§14); `postbuild` runs check-live-out →
`csp-live-hashes.mjs --check` → the page-images gate (§15) → `scripts/link-graph-check.mjs`. All
five must pass before any commit or deploy.

The link-graph gate fails on an internal link that is relative, slashless, a redirect source, a
missing route, or a page whose canonical is missing or points elsewhere; on an indexable page that
no other indexable page links (an orphan); on a cluster page (the service pages with
`/construction/`, the cities, the solutions, the guides) that fewer than 4 other indexable pages
link from their content, that links fewer than 2 of its siblings, or that is noindex or not
self-canonical — unless it is a twin canonicalised to a page of its own cluster (the flagship's
`/services/construction-guidance/` → `/construction/`); and on an empty cluster. The `qa-build-gate` skill adds the output assertions on
`out/` (route count, unique titles, one H1, canonical presence, JSON-LD, sitemap parity, orphans,
chunk weight); CI re-runs the gate and asserts the export.

Current baseline (2026-11-14): **49 emitted `index.html`** (47 content + the noindex
`/contact/thank-you/` + 404), **45 `<url>` in sitemap.xml**: the 47 content routes minus the
flagship twin `/services/construction-guidance/` (it canonicalises to `/construction/`) and minus
the noindex `/legal/terms/`; the noindex thank-you page is not listed either. CI derives the noindex
exclusions from the export's robots meta. `lastmod` only on the ten guides (their real
`dateModified`). Content routes: 28 original + `/pricing` + `/solutions` hub + 6 solutions +
`/guides` hub + 10 guides; `/gallery/` replaced `/projects/` one for one (§15). 43 routes carry
images. 34 answer blocks pass `scripts/answer-block-check.mjs`.

---

## 10. Deploy — read this before shipping

**Production is Cloudflare Pages (project `visionsecurity`), direct upload via wrangler. Pushing to
`main` deploys nothing; `.github/workflows/ci.yml` is build-only.** Apex _and_ `www` are proxied CNAMEs to
`visionsecurity.pages.dev`.

```powershell
powershell -File "c:/Users/robiu/antigravity/Projects/Israeli services sites/ops/deploy-site.ps1" -Domain visionsecurity.co.il -DryRun
powershell -File "c:/Users/robiu/antigravity/Projects/Israeli services sites/ops/deploy-site.ps1" -Domain visionsecurity.co.il -Confirm
```

The script does the Cloudflare drift check, gates the output, preserves `out.prev/` for rollback and
logs the deploy. `DEPLOYMENT.md` documents the manual `npx wrangler pages deploy ./out` alternative.
**Deploying is a production mutation — always ask first.** See the `deploy-vision-security` skill.

Two live-environment facts that are easy to get wrong:

- **HSTS is present**, but it comes from the **Cloudflare zone**, not from `public/_headers`
  (`Strict-Transport-Security: max-age=15552000`). Verify headers on the wire, not in the file.
- **Cloudflare Email Address Obfuscation must stay OFF** on this zone — it rewrites `mailto:` into a
  `/cdn-cgi/l/email-protection#…` URL that 404s. `components/ui/EmailOff.tsx` is belt-and-braces.

**The `pages.dev` hosts stay out of search.** They serve this same build, so `public/_headers` sends
`X-Robots-Tag: noindex` on `https://visionsecurity.pages.dev/*` (the production alias) and
`https://:version.visionsecurity.pages.dev/*` (the host each deploy gets). Both rules match on the
hostname: the apex and `www` never receive them. After every deploy:

```bash
curl -sSI https://visionsecurity.pages.dev/ | grep -i x-robots-tag   # expect: noindex
curl -sSI https://visionsecurity.co.il/ | grep -i x-robots-tag       # expect: nothing
```

If the apex ever shows it, roll back from `out.prev/` at once. The comment in `public/_headers` also
gives the check for the per-deploy host that wrangler prints.

`DEPLOYMENT.md` keeps a leftover Workers-era token note and sanity check (it greps the
`workers/scripts` API), marked obsolete in place — they contradict the document's own Pages
framing. Don't follow them.

---

## 11. Commands

| Task             | Command                                    |
| ---------------- | ------------------------------------------ |
| Dev server       | `npm run dev`                              |
| Production build | `npm run build`                            |
| RTL guard        | `npm run preflight`                        |
| Lint             | `npm run lint`                             |
| Type-check       | `npm run typecheck`                        |
| Format / check   | `npm run format` · `npm run format:check`  |
| Full gate        | `npm run gate`                             |
| Image gate       | `npm run images:check` (also in postbuild) |
| Link-graph gate  | `npm run links:check` (also in postbuild)  |
| Image coverage   | `npm run images:status`                    |
| Draft images     | `npm run dev:images`                       |

There is **no** `image:optimize` script in this repo.

---

## 12. AI personas & skills

Agents live in [`.claude/agents/`](./.claude/agents/) and are mirrored for Cursor in
[`.cursor/rules/`](./.cursor/rules/). Skills live in [`.claude/skills/`](./.claude/skills/) — start
with `vision-security-architecture`, then the specialist skill for the task.

`docs/` holds two layers. **Strategy** decides what exists and why; **acceptance bars** decide whether
a specific change may ship. Read the strategy doc for the area once, then work to the bar.

| Layer          | File                                                                      | Answers                                                 |
| -------------- | ------------------------------------------------------------------------- | ------------------------------------------------------- |
| **Strategy**   | [seo-geo-aeo-strategy.md](docs/seo-geo-aeo-strategy.md)                   | silo architecture, clustering, local, AEO/GEO, entity   |
|                | [eeat-and-trust.md](docs/eeat-and-trust.md)                               | the proof ladder, case studies, the fabrication line    |
|                | [ux-cro-security.md](docs/ux-cro-security.md)                             | conversion hierarchy, form doctrine, CSP plan           |
|                | [performance-guidelines.md](docs/performance-guidelines.md)               | **hard byte budgets** + measurement protocol            |
|                | [accessibility-and-i18n.md](docs/accessibility-and-i18n.md)               | WCAG/IS 5568 + the bilingual architecture               |
|                | [mobile-ux-and-personalization.md](docs/mobile-ux-and-personalization.md) | thumb zone, sticky bar, what personalization is safe    |
|                | [data-tracking-infrastructure.md](docs/data-tracking-infrastructure.md)   | event taxonomy, the no-PII rule, server-side verdict    |
|                | [growth-plan.md](docs/growth-plan.md)                                     | the agreed phase sequencing                             |
| **Acceptance** | [optimization-backlog.md](docs/optimization-backlog.md)                   | the ranked findings and their priorities                |
|                | [content-standards.md](docs/content-standards.md)                         | word floors, doorway test, answer-block shape           |
|                | [keyword-map.md](docs/keyword-map.md)                                     | term lists, title/H1/description formulas               |
|                | [schema-graph.md](docs/schema-graph.md)                                   | the target JSON-LD node graph                           |
|                | [business-facts.md](docs/business-facts.md)                               | **what is and is not verified — check before claiming** |

---

Page images (§15): agents `image-art-director` (owns the slot plan) and `image-qa-reviewer` (the
blind, installer's-eye pass before the owner's board); skills `page-imagery` (what words may say about
a picture) and `page-images-pipeline` (the operator runbook).

## 13. Scope guardrails

- Implement real UI, sections, or content only when asked. Don't opportunistically redesign.
- Don't add an 11th city until all 10 pass the doorway test in
  [docs/content-standards.md](docs/content-standards.md). All ten pass it mechanically since
  2026-08-30 (`node scripts/doorway-check.mjs` after a build; it is run by hand, not by the gate or
  CI); the business-side local facts in business-facts §F stay 🔶.
- Don't add dependencies without a reason that survives "can the platform already do this?"
- Don't put PII in `dataLayer`.
- Cloudflare zone settings (AI crawler policy, Scrape Shield, cache rules) are **the owner's to
  change**. Document the exact toggle; never assume it was done.

---

## 14. Live surfaces — the announcement bar, the seasonal card, the updates strip

Fleet live-kit (owner decision 2026-10-11; canonical in `../3locksmiths.co.il/fleet/live-kit/`,
see its README). Every page carries a thin announcement bar between the skip link and the sticky
header — it is **not** sticky and scrolls away — whose line is chosen **before first paint** by the
Israeli calendar (memorial days, Yom Kippur, Tisha B'Av, election day and Rabin day silence it —
not the minor fasts; Shabbat and chag silence the seasonal lines) and by the fleet status switch
(`https://imgquarry.com/status/fleet.json`: quiet / reduced / off). One seasonal card (a native
`<dialog>`, the pilot's rules: never from search, 2nd page or 20 s + scroll, once per 14 days,
never on calm or no-card pages, never over the open mobile menu, a bottom sheet above the sticky
call bar on phones). The homepage shows an updates strip after "how it works"; it hides itself 45
days after the newest item — that is 30/08/2026, so the strip is hidden from 14/10/2026 until a
newer real item is added (the owner added none on 2026-10-12: it ships as is).

- **Edit here:** `content/live/_campaigns.mjs` (lines, windows, the card) and
  `content/live/_updates.mjs` — wording only from sentences the site already shows, each quoted in
  `source` with its file (the gate checks the quote is still there and is on the page the line
  links to). Nothing 🔶 in [business-facts.md](docs/business-facts.md), and nothing ✅ that the
  owner has not approved for these surfaces. The ⛔ stems in `live.config.mjs`, together with
  the fleet's rules in `lib/live/claims.mjs` (its `warranty` rule is what blocks «אחריות»), block
  hours, availability, emergency, speed, warranty, price, a free survey, instalments, coverage,
  credentials, brands, counts and reviews — including those now ✅ (the hours, §A; the warranty
  since 2026-11-02, §D; 24/7 emergency, the free survey, «מבוטחים» and nationwide by arrangement
  since 2026-11-13, §K). A line that states one needs a stem change (for a fleet rule such as
  `warranty`, an `allowClaims` entry in `live.config.mjs`), its mutation re-test and the owner's
  approval of the wording. Calm / no-card pages and this site's own ⛔ stems:
  `live.config.mjs` — written against near-misses (final letters both ways, plurals, synonyms;
  mutation-tested 2026-10-12, see its comment); after changing a stem, feed it reworded 🔶 claims
  and the site's own sentences, and see it fail the first and pass the second. Never quote what the
  site cannot vouch for: `forbiddenSources` in `live.config.mjs` lists `data/testimonials.ts`
  (invented copy, still live — golden rule 2), the section and stars that present it, `/reviews/`,
  `/gallery/` and the image manifest `content/images/` (they replaced `/projects/` there on
  2026-11-02), the trust bar and the about page, and the register gate fails any line that cites
  one, linked or not (mutation-tested 2026-10-12). It is the only source guard an unlinked line
  (evergreen, wartime) has. The gate does not read an updates-strip item's source against it —
  check that by eye.
- **Approval:** both registers carry the owner's approval of 2026-10-12 (fleet wording sign-off
  page, fingerprint `3dd60aa1ed3e`). A register without `approved: "YYYY-MM-DD — who, how"` fails
  the build — CI included — and a wording change needs a new approval. Only the owner approves:
  never write `approved` yourself, least of all to make the gate pass.
  `LIVE_DRAFT=1 npm run build` previews a draft locally; it writes the draft into `out/` and marks
  it with `out/.live-draft`, which `check-live-out` keeps while either register lacks `approved`
  (a standalone re-run cannot clear it). `deploy-site.ps1` refuses any `out/` that carries the
  marker, `-DeployOnly` included (fixed 2026-10-12 — before that, `-DeployOnly` skipped the check),
  and discards a draft `out/` instead of rotating it into `out.prev/`, the rollback copy. After a
  draft preview, rebuild without it once both registers are approved.
- **Never edit:** `lib/live/**`, `scripts/live/**`, `public/assets/live.js`,
  `content/live/_calendar*.json`, `live-kit.lock.json` — byte-locked kit copies;
  `scripts/live/check-live-copy.mjs` fails the build if they change. Fix the kit upstream and
  re-sync. `components/live/Live.tsx` is this site's own (the kit template, reading `manifest`).
- **Gates, inside `npm run build`:** `prebuild` = check-live-copy → check-live-register →
  check-live-schedule → `scripts/csp-live-hashes.mjs` (writes the two inline live scripts' hashes
  into `public/_headers` — commit it with the register change); `postbuild` = check-live-out (the
  built pages carry exactly what the registers say) → `csp-live-hashes.mjs --check`, then the
  page-images and link-graph gates (§9). `scripts/doorway-check.mjs` strips the live regions as
  chrome.
- **Breakpoint:** this site's phone layout runs to 1023px (`lg`), the kit's to 991px —
  `app/globals.css` keeps the phone rules between the two: the bar opens only for a live line (and
  stays shut on calm pages and the 404), and the card is the bottom sheet above the sticky call
  bar (`--live-sticky-offset` = the bar's 49px, border included, + 16px). Colours: `--live-*`
  there. Tap targets need nothing from the site: since 2026-10-12 the kit ships this site's floor
  (44px, 8px apart) — the card's ✕, its link and the strip's links at 44px, the card link 8px
  under the buttons. Do not re-add site overrides for them.
- **The 404 page marks itself calm** — `<div data-live-calm-page hidden />` in
  `app/not-found.tsx`: it answers every unknown URL, so no path in `live.config.mjs` can name it.
  No seasonal line and no card there; keep the marker if the page is rewritten.
- **Popups:** `docs/ux-cro-security.md` §6 said "no interstitials, no popups". The card is the
  owner's 2026-10-11 fleet decision and is recorded there as the one exception — and, since
  2026-10-12, that it may open at any hour, outside this business's hours too (fleet decision).
- **The owner's answers of 2026-10-12** (fleet wording sign-off page;
  [business-facts.md](docs/business-facts.md) §I): the wording approved as drafted; the wartime
  line ״פועלים בכפוף להנחיות פיקוד העורף״ confirmed for this business (it shows only while the
  switch says `reduced`); the card may open at all hours (fleet); ONE shared GTM trigger for the
  fleet; the updates strip ships as is, with no new item.
- **Before the first deploy:** done — the wording approved (2026-10-12); the kit committed in
  3locksmiths and re-synced (the lock names `cf3a5460aa8b`, no `+dirty`). Since checked on the wire (2026-11-01): the status switch answers this site's three origins, the
  shared GTM trigger matches this hostname (re-checked in the container on 2026-11-14), and
  `NTFY_TOPIC` is set. The steps, for the record: add this site's three origins to the status switch's CORS list
  BEFORE the deploy (without it every seasonal line and the card stay off — and not silently: on
  a phone each first page view paints the seasonal bar, then drops it when the read fails, a
  ~0.04 layout shift; measured 2026-10-11); widen the ONE shared GTM trigger
  `CE - popup events (3locksmiths)` so its hostname condition matches every fleet site, this one
  included (owner decision 2026-10-12 — not a trigger per site); give the weekly reminder
  (`.github/workflows/remind.yml`) its secret:
  `gh secret set NTFY_TOPIC -R robiuzan/visionsecurity.co.il`.

---

## 15. Page images — illustrations under one note

**Images here are illustrations under one site-wide note, and the honesty rule lives in the words.** Every image is an AI rendering of how this kind of work looks, unless its manifest entry says `owner-supplied`. A rendering may show a figure, a device, a building type or a typical fault. No alt, caption, heading or nearby sentence may present it as a job we did, a place, a customer, a date, a count, a result, a device we supply or a member of our staff. The two figures are synthetic characters, never named, never called staff, never given a company role (owner, manager, team member) or a quote. One note carries the disclosure: footer, `/gallery/`, under the team figure. There is no per-image label. A rendering, or a sentence, that presents an image as our real installation remains the same category of problem as an invented testimonial.

**The owner's decisions (2026-11-01 and 2026-11-02, in chat; [business-facts.md](docs/business-facts.md) §J):**

| #   | Decision                                                                                                                                                                         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Two AI characters, `tech-a` (older) and `tech-b` (younger), never named, never called staff. The owner's file labels for them never enter this repo, a config or a page (D6).    |
| D2  | `/gallery/` replaces `/projects/` (301 in `public/_redirects`); the nav label is גלריה.                                                                                          |
| D3  | The «5.0» and «מאות פרויקטים מרוצים» stats are gone, «מוסמכים» is softened, no person near the testimonials.                                                                     |
| D4  | 37 routes carry images (43 since the six guides of 2026-11-13, below). None on `/reviews/`, `/legal/*`, `/contact/thank-you/`, the 404. The footer note is on every page.        |
| D5  | The note says «התמונות באתר …», never «חלק מהתמונות» (every image is a rendering; the gate fails it).                                                                            |
| D7  | The text-free shield emblem on the left chest of every figure.                                                                                                                   |
| D9  | The logo bottom-right on every image, tagline dropped, plates cut from `visionsecurity_logo2.png`.                                                                               |
| D10 | Every screen is dark. No lit monitor, no sample footage.                                                                                                                         |
| D11 | Two-state pairs are two separate frames in the same light, with fixed captions. Never a split image, never «לפני ואחרי».                                                         |
| D15 | Renderings never in `og:image`, JSON-LD, an image sitemap or Google Business Profile.                                                                                            |
| D18 | Every image shows a description; card thumbnails on `/solutions/` and `/guides/` use the card's own text.                                                                        |
| D19 | No person within one screen of a sentence naming a project manager, the owner or a contact person, or of an unconfirmed claim. `/construction/` and `/contact/` are people-free. |

D19 in practice (owner's yes of 2026-11-03, batch `06a1e890`): `/` carries no person (its hero and trust
bar name the owner); the two-figure frame (`about-team`) sits only on `/about/`, directly above its AI note,
as the one owner-approved exception. Persons appear on `/services/cctv/`, `/services/alarm-systems/`,
`/services/access-control/`, `/pricing/`, `/solutions/private-home/`, `/about/` and the gallery.

**Installed 2026-11-03:** 71 of 72 slots (`services-intercom-main` left out); 108 placements; ≈ 5 MB.

**2026-11-13 — six new guides, no new render.** Each new guide carries two already-approved,
people-free frames as `reuse` rows (a lead with a thumbnail, and a mid), plus its card thumbnail on
`/guides/`: 18 placements on 12 approved entries (the user's choice in chat; no pixel, alt, caption or
approval changed). 126 placements on 43 routes. The rows were added to `slots.json` and to
`plan.json` directly — **not** by re-running `plan-generator.mjs`, which would also refresh every
slot's quoted `context` from the changed `data/*.ts`. The toolkit's `stage` now adds a plan's new
placements to an approved entry whose pixels are unchanged (never removes one, never sends it back to
the board): `stage --only <the source ids> --dry-run`, then without `--dry-run`. The guides index
matches each card's thumbnail by the guide's lead image id, so a reused lead works.

**Where things live.** The plan: `content/images/plan.json` (72 renders, 56 reuses), generated from
`Media Studio/sites/visionsecurity/slots.json` by its `plan-generator.mjs`. The manifest:
`content/images/manifest.json`, written only by the toolkit's `stage` and `install`. The notes:
`content/images/notice.json`, the same texts as `site.json disclosure.texts` (`doctor` compares).
Approved files: `public/images/<group>/`. Candidates: `public/images/_candidates/` (gitignored).

**How an image renders.** Only through `components/images/Figure.tsx` (or `FieldStrip`,
`FigurePair`, `TeamTeaser`), from `lib/images.ts`. Each template computes its one priority image with
`leadSlotOf(route, [slots in DOM order])`; a priority image never sits inside a `Reveal`. A lead image
beside the H1 goes through `PageHeader media` (after the CTA row on phones) and the hero through
`Hero figure`. Dark bands use `Figure tone="dark"`.

**The brand logo is not a §15 image.** `lib/brand.ts` (header and footer, since 2026-11-03) is the
owner's own artwork: no manifest entry, outside `/images/`, rendered by `SiteImage` directly, and the
header copy is eager with its own `fetchpriority="high"`. The gate's one-priority rule counts content
images only, so a page with a lead image carries two high-priority images by design. None of the
notes is about the logo. The on-light lockup is also the JSON-LD business `logo` (since
2026-11-14): `public/brand/logo-on-light.png`, derived as `assets/brand/README.md` records, named in
the graph as a plain URL under `/brand/` — never under `/images/`, never an `ImageObject` (the
images gate fails both).

**Budgets.** large / half / tile / thumb 200 / 170 / 120 / 80 KB; a page 600 KB (`/construction/` 800 KB,
`/gallery/` 2.5 MB); `out/images/` 16 MB; `out/` 26 MB.

**The pipeline** (from `Media Studio`, `node page-images/cli.mjs <cmd> --site visionsecurity`):
`brief` → `digest` → the owner's yes in chat → `approve --batch <id> --by "owner in chat"` →
`generate` → `qa` → `alt` → set the eight pair captions → `finish` → `stage` → the
`image-qa-reviewer` pass and regenerate loop → `review` (the owner's board, `http://localhost:4310`)
→ `install`. Batches holding people add `,*-nopeople` to `--only`. `--cap` counts the whole
ledger. The `page-images-pipeline` skill has every command.

**Draft mode.** `npm run dev:images` (or `IMAGES_DRAFT=1 npm run build`) shows candidates in place with
a «טיוטה» badge and writes `out/.images-draft`; `ops/deploy-site.ps1` refuses that export, including
with `-DeployOnly` (proven 2026-11-02).

**The gate.** `scripts/images/check-images-out.mjs` runs in `postbuild` after check-live-out and
`csp-live-hashes.mjs --check`; `scripts/link-graph-check.mjs` runs after it (§9). It checks: every
content route ≥ `minPerContentPage` images, one priority per page, width/height/alt on every image,
alt and captions pass the claim stems, no file shared between city pages, no rendering in JSON-LD
or `og:image`, the three notes where they belong. `npm run images:status` prints coverage.

**Replace, retire, revoke.** A new picture is a new file name; the old entry gets `retired` and its
file stays ≥ 60 days. A withdrawn character is replaced by a people-free twin at the same box.
