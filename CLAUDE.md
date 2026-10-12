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
- **Hours:** א׳–ה׳ 08:00–18:00, ו׳ 08:00–13:00.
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
   policy violation, not merely a style problem.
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
   `manifest`, `TEL_HREF`, `whatsappUrl()`, `NAV_LINKS`, `BRANDS`.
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
`lucide-react` · `framer-motion` · `clsx` + `tailwind-merge` via `cn()` · `@ishub/site-kit`.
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
  not-found.tsx           # 404
  services/               # index + [slug] — 6 services, ENGLISH slugs
  service-areas/          # index + [city] — 10 cities, ENGLISH slugs
  solutions/              # index + [slug] — 6 property-type pages (growth-plan §3.2)
  guides/                 # index + [slug] — long-form guides, Article JSON-LD (§3.3)
  pricing/                # cost-driver explainer — no prices until business-facts §E confirms (§3.1)
  construction/ about/ projects/ reviews/ faq/ contact/
  legal/privacy/ legal/accessibility/ legal/terms/
components/
  ui/         Button Container Prose Reveal JsonLd EmailOff ServiceIcon StarRating
  sections/   Hero TrustBar ServicesGrid ServiceCard FlagshipSpotlight HowItWorks
              Testimonials FaqAccordion LeadCaptureSection BeforeAfterSlider
              PageHeader Breadcrumbs
  layout/     Navbar Footer StickyContact
  forms/      LeadForm
  live/       Live.tsx — the fleet live-kit's bar, card and updates strip (§14)
data/         services.ts (6) cities.ts (10) solutions.ts (6) guides.ts (4) faqs.ts process.ts testimonials.ts
lib/
  site.ts             # ⭐ NAP, SITE, TEL_HREF, whatsappUrl(), NAV_LINKS, BRANDS, BRAND
  seo.ts              # buildMetadata() — canonical + OG
  structured-data.ts  # JSON-LD builders wrapping @ishub/site-kit/seo
  types.ts utils.ts validation.ts fonts.ts
scripts/preflight-rtl-check.mjs      # the RTL guard
content/live/         # §14: _campaigns.mjs + _updates.mjs (edit) · _calendar*.json (locked)
live.config.mjs       # §14: calm / no-card pages, this site's ⛔ claim stems
lib/live/ scripts/live/ public/assets/live.js   # §14: fleet live-kit copies — byte-locked
site.config.json      # SiteManifest — SYNCED FROM THE ROSTER, do not edit here
docs/                 # the acceptance bars every agent cites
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
        │
        ├── data/services.ts · cities.ts · faqs.ts · process.ts · testimonials.ts
        │
        ├── lib/seo.ts            buildMetadata()
        ├── lib/structured-data.ts localBusinessJsonLd · serviceJsonLd · faqPageJsonLd · breadcrumbJsonLd
        ▼
app/**/page.tsx  →  components/**
```

**Identity and NAP go up the chain to the roster; wording goes in `data/*.ts`; layout goes in
components.** A phone number or service name typed into a component is a bug.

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
- Honor `prefers-reduced-motion` — `app/globals.css` has a global block, but `framer-motion`
  animations must respect it too.

---

## 8. SEO, schema, accessibility

- **One `<h1>` per page**, matched to search intent. Everything else `<h2>`/`<h3>`, no skipped levels.
- **Titles:** `app/layout.tsx` sets `template: "%s | ${SITE.name}"`. A page's own `title` must
  therefore **never append the brand again**. `app/about/page.tsx:13` currently does
  (`"אודות וויז'ן סקיוריטי"` → `"אודות וויז'ן סקיוריטי | וויז'ן סקיוריטי"`). See the `seo-metadata` skill.
- **Canonicals:** self-referencing, trailing slash, byte-identical to the `sitemap.xml` `<loc>`.
- **`app/sitemap.ts` `staticPaths` is hand-maintained.** A new static route builds fine and is
  silently absent from the sitemap. Service and city routes are derived and safe.
- **JSON-LD** via `lib/structured-data.ts`. Target graph: [docs/schema-graph.md](docs/schema-graph.md).
  `Review`/`AggregateRating` ship **only** when sourced — see Golden Rule 2.
- **Accessibility:** WCAG 2.1 AA + Israeli Standard **IS 5568**. Contrast ≥ 4.5:1, keyboard
  navigable, visible focus, semantic landmarks. `app/legal/accessibility/page.tsx` must stay truthful.
- **Lead form:** honeypot (`bot_trap`), no PII in `dataLayer`, no secrets in `NEXT_PUBLIC_*`. The
  Web3Forms access key is public by design and comes from the manifest.

---

## 9. Build gate

```
npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build
```

All five must pass before any commit or deploy. The `qa-build-gate` skill adds the output assertions
on `out/` (route count, unique titles, one H1, canonical presence, JSON-LD, sitemap parity, orphans,
chunk weight).

Current baseline: **43 emitted `index.html`** (41 content + the noindex `/contact/thank-you/` +
404), **40 `<url>` in sitemap.xml** (the flagship service page canonicalises to `/construction/`
and is therefore excluded; the thank-you page is noindex and excluded). Content routes: 28
original + `/pricing` + `/solutions` hub + 6 solutions + `/guides` hub + 4 guides.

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

`DEPLOYMENT.md` still contains a leftover Workers-era sanity check that greps the `workers/scripts`
API — it contradicts the document's own Pages framing. Don't follow it.

---

## 11. Commands

| Task             | Command                                   |
| ---------------- | ----------------------------------------- |
| Dev server       | `npm run dev`                             |
| Production build | `npm run build`                           |
| RTL guard        | `npm run preflight`                       |
| Lint             | `npm run lint`                            |
| Type-check       | `npm run typecheck`                       |
| Format / check   | `npm run format` · `npm run format:check` |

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

## 13. Scope guardrails

- Implement real UI, sections, or content only when asked. Don't opportunistically redesign.
- Don't add an 11th city until all 10 pass the doorway test in
  [docs/content-standards.md](docs/content-standards.md). All ten currently fail it.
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
  links to). Nothing 🔶 in [business-facts.md](docs/business-facts.md): no hours, availability,
  emergency, speed, warranty, price, free survey, instalments, coverage, credentials, brands,
  counts or reviews. Calm / no-card pages and this site's own ⛔ stems: `live.config.mjs` — written
  against near-misses (final letters both ways, plurals, synonyms; mutation-tested 2026-10-12, see
  its comment); after changing a stem, feed it reworded 🔶 claims and the site's own sentences,
  and see it fail the first and pass the second. Never quote what the site cannot vouch for:
  `forbiddenSources` in `live.config.mjs` lists `data/testimonials.ts` (invented copy, still live —
  golden rule 2), the section and stars that present it, `/reviews/`, `/projects/`, the trust bar
  and the about page, and the register gate fails any line that cites one, linked or not
  (mutation-tested 2026-10-12). It is the only source guard an unlinked line (evergreen, wartime)
  has. The gate does not read an updates-strip item's source against it — check that by eye.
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
  built pages carry exactly what the registers say) → `csp-live-hashes.mjs --check`.
  `scripts/doorway-check.mjs` strips the live regions as chrome.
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
  3locksmiths and re-synced (the lock names `cf3a5460aa8b`, no `+dirty`). Still open, each a step
  of its own outside this repo: add this site's three origins to the status switch's CORS list
  BEFORE the deploy (without it every seasonal line and the card stay off — and not silently: on
  a phone each first page view paints the seasonal bar, then drops it when the read fails, a
  ~0.04 layout shift; measured 2026-10-11); widen the ONE shared GTM trigger
  `CE - popup events (3locksmiths)` so its hostname condition matches every fleet site, this one
  included (owner decision 2026-10-12 — not a trigger per site); give the weekly reminder
  (`.github/workflows/remind.yml`) its secret:
  `gh secret set NTFY_TOPIC -R robiuzan/visionsecurity.co.il`.
