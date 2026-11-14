---
name: vision-security-architecture
description: Start-here orientation for visionsecurity.co.il — the roster → site.config.json → lib/site.ts → data/*.ts → routes data flow, the file map, static-export constraints (no headers, redirects, middleware or API routes), the lib/seo.ts + lib/structured-data.ts wrapper layer, the lib/site.ts copy constants, the three-point RTL guard and the build gates (link graph, page images, live kit), the npm scripts, the site-kit tarball trap, and the deploy truth. Use at the start of any task in this repo, or when unsure where content, routes, metadata or business facts come from. Triggers: "where does X live", "how is this site built", "orient me", "architecture", "why is this not working in production", "מאיפה מגיע התוכן".
---

# visionsecurity.co.il architecture

וויז'ן סקיוריטי — security cameras, alarms, intercom, access control, low-voltage infrastructure, and
a flagship construction-phase project-management service. Hebrew RTL marketing site, **47 content
routes**, Next.js 14 App Router compiled to static HTML. Read this before changing anything.

## The stack, and what it forbids

Next **14.2** · React **18** · TypeScript strict + **`noUncheckedIndexedAccess`** · Tailwind **v4**
(CSS-first `@theme` in `app/globals.css` — **there is no `tailwind.config.ts`**) · `lucide-react` ·
`cn()` from `clsx` + `tailwind-merge` · `@ishub/site-kit` (ships raw TS, hence `transpilePackages`).
No animation library: `framer-motion` was removed on 2026-08-30, and `components/ui/Reveal.tsx` is an
IntersectionObserver plus a CSS transition that the global reduced-motion block covers.

```js
// next.config.mjs
output: "export",       trailingSlash: true,
images: { unoptimized: true },
transpilePackages: ["@ishub/site-kit"],
eslint:     { ignoreDuringBuilds: false },   // lint failures break the build
typescript: { ignoreBuildErrors: false },    // type errors break the build
```

`output: "export"` **forbids** `headers()`, `redirects()`, `rewrites()`, middleware, API routes, ISR
and server actions. Response headers come from `public/_headers` at the Cloudflare edge; redirects
from `public/_redirects`. **If a task seems to need one of the forbidden APIs, the answer is at the
edge, not in Next.**

## Data flow — the thing to internalise

```
Israeli services sites/roster/sites/visionsecurity.json  ← EDIT HERE for NAP, brand, schema, analytics
        │  (ops sync)
        ▼
site.config.json          SiteManifest                   ← NEVER edit directly
        │
        ▼
lib/site.ts               manifest · SITE · TEL_HREF · whatsappUrl() · NAV_LINKS · BRANDS · BRAND
        │                 EMERGENCY_LINE · TRUST_FACTS + trustFactText() · NATIONWIDE_LINE
        │                 CORE_AREAS_LINE · IN_CORE_AREAS · IN_AREA · WHATSAPP_DEFAULT_TEXT
        │
        ├─► data/services.ts (6) · cities.ts (10) · solutions.ts (6) · guides.ts (10)
        │   faqs.ts · process.ts · gallery.ts · team-band.ts · testimonials.ts
        │
        ├─► lib/seo.ts             buildMetadata()  — canonical + OG
        ├─► lib/structured-data.ts localBusinessJsonLd · serviceJsonLd · solutionJsonLd
        │                          collectionPageJsonLd · faqPageJsonLd · breadcrumbJsonLd · articleJsonLd
        ▼
app/**/page.tsx  →  components/**
```

**Identity and NAP go up to the roster. Wording goes in `data/*.ts`. Layout goes in components.**
A phone number, service name or coverage line typed into a component is a bug.

### The copy constants — never retype a fact they hold

`lib/site.ts` also carries the confirmed facts as constants, and `data/services.ts`,
`data/solutions.ts`, `data/faqs.ts`, `data/process.ts` and `data/guides.ts` build their copy from
them through template literals:

| Constant                         | What it is                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------ |
| `TRUST_FACTS`, `trustFactText()` | the seven confirmed trust facts; `trustFactText(key)` for a sentence that states one |
| `EMERGENCY_LINE`                 | «שירות חירום 24/7»                                                                   |
| `NATIONWIDE_LINE`                | «שירות ארצי בתיאום» — a way of working, never a place, never a ב in front            |
| `CORE_AREAS_LINE`                | «מרכז הארץ, גוש דן והשרון» — a bare list, never a ב in front                         |
| `IN_CORE_AREAS`, `IN_AREA`       | «במרכז הארץ, בגוש דן ובשרון», and each region's typed ב-form (בשרון, not בהשרון)     |
| `BRANDS`                         | brands we install — never authorisation or dealership                                |

A fact found in none of these, `SITE` or `data/*.ts` is unconfirmed (CLAUDE.md golden rule 1): check
`docs/business-facts.md` before writing it anywhere.

### The wrapper layer — do not bypass it

Unlike other fleet sites, this repo does **not** call `@ishub/site-kit/seo` from pages. It wraps:

| Need              | Use                                                 | Not                          |
| ----------------- | --------------------------------------------------- | ---------------------------- |
| page metadata     | `buildMetadata()` from `@/lib/seo`                  | raw `Metadata` objects       |
| JSON-LD           | `@/lib/structured-data`                             | `@ishub/site-kit/seo`        |
| emitting JSON-LD  | `<JsonLd data={…} />` from `@/components/ui/JsonLd` | inline `<script>`            |
| phone / WhatsApp  | `TEL_HREF`, `whatsappUrl()` from `@/lib/site`       | literals                     |
| link to a service | `serviceHref(service)` from `@/lib/utils`           | `/services/${slug}/` by hand |

`lib/structured-data.ts` exposes seven builders — four kit wrappers (`localBusinessJsonLd`,
`serviceJsonLd`, `faqPageJsonLd`, `breadcrumbJsonLd`), `solutionJsonLd` (on the kit's Service
builder), and the hand-written `collectionPageJsonLd` (the hubs) and `articleJsonLd` (`/guides/`,
author = the business entity until a named person is confirmed).

## Routes — 49 emitted `index.html` (47 content + noindex thank-you + 404), 45 sitemap URLs

| Route                                                                                                 | Source                                               | Count |
| ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----- |
| `/`                                                                                                   | `app/page.tsx`                                       | 1     |
| `/services/` `/service-areas/` `/construction/` `/about/` `/gallery/` `/reviews/` `/faq/` `/contact/` | own dirs under `app/`                                | 8     |
| `/legal/privacy/` `/legal/accessibility/` `/legal/terms/` (terms is **noindex**, not in sitemap)      | `app/legal/*`                                        | 3     |
| `/services/{slug}/`                                                                                   | `app/services/[slug]/page.tsx`                       | 6     |
| `/service-areas/{city}/`                                                                              | `app/service-areas/[city]/page.tsx`                  | 10    |
| `/solutions/` + `/solutions/{slug}/`                                                                  | property-type pages (`data/solutions.ts`)            | 7     |
| `/guides/` + `/guides/{slug}/`                                                                        | long-form guides, Article JSON-LD (`data/guides.ts`) | 11    |
| `/pricing/`                                                                                           | cost-driver explainer — no prices until confirmed    | 1     |
| `/contact/thank-you/`                                                                                 | post-submit landing — **noindex**, not in sitemap    | 1     |
| `/404`                                                                                                | `app/not-found.tsx`                                  | —     |
| `/sitemap.xml` `/robots.txt` `/manifest.webmanifest`                                                  | `app/sitemap.ts` `robots.ts` `manifest.ts`           | —     |

The sitemap lists 45 of the 47 content routes: `/services/construction-guidance/` canonicalises to
`/construction/` and is excluded — a sitemap lists canonical URLs only — and `/legal/terms/` is
noindex. Only the ten guides carry `lastmod` (their real `dateModified`).

Slugs are **English kebab-case** on every silo — `cctv`, `alarm-systems`, `intercom`,
`access-control`, `infrastructure`, `construction-guidance`; `tel-aviv`, `ramat-gan`, `givatayim`,
`herzliya`, `raanana`, `kfar-saba`, `petah-tikva`, `rishon-lezion`, `holon`, `netanya`; the solution
and guide slugs too. There is no Hebrew-slug encoding problem here, and no percent-escaping to worry
about in the sitemap.

### The hand-maintained sitemap trap

`app/sitemap.ts` derives service, city, solution and guide URLs from `data/*`, but its `staticPaths`
array is **hand-written**. A new top-level route builds, exports and links fine while being silently
absent from `sitemap.xml` — CI's sitemap-parity step fails it, a local build does not. Any new static
route means editing that array in the same commit.

### The flagship has one canonical owner

`/construction/` and `/services/construction-guidance/` both present the flagship service from the
same data. **`/construction/` is the canonical owner** (it is the nav-linked B2B landing page): the
service page's `generateMetadata` sets `path: "/construction"` when `service.flagship`, the sitemap
excludes it, and it emits breadcrumbs only — `/construction/` owns the `Service` + `FAQPage` nodes.
Every service link goes through `serviceHref()` (`lib/utils.ts`), which sends the flagship to
`/construction/`; nothing links the twin, and the link-graph gate fails a link to it. Deep B2B copy
goes on `/construction/`; do not undo the canonical without a deliberate decision.

## The link graph (reconnected 2026-08-17)

Until Phase 1 of `docs/growth-plan.md`, `/service-areas/` and all ten city pages were unreachable
from site chrome — ~39% of the site with no inbound link. The cluster is now wired four ways: the
`אזורי שירות` entry in `NAV_LINKS` (`lib/site.ts`), the footer `quickLinks`, the homepage
`ServiceAreas` band (`components/sections/ServiceAreas.tsx`), and an "איפה אנחנו מתקינים" block on
every service page and `/construction/`. City pages link their geographic neighbours first (`nearby`
in `data/cities.ts`, `getNearbyCities`) and then every other city (`getOtherCities`).

Since 2026-11-14 the small clusters (6 services, 6 solutions, 10 cities) link every sibling, most
relevant first: each service page and `/construction/` shows all five other services
(`RELATED_SERVICES` order, the rest appended by `getRelatedServices` in `data/services.ts`), each
solution page the five other solutions, each city page all nine other cities. Each guide links at
least two others under «מדריכים נוספים». **Any new route must get a chrome or hub link in the same
commit.** The link-graph gate now makes a missed one an error: `scripts/link-graph-check.mjs` runs
last in `postbuild`, as a named CI step, and as `npm run links:check`. It fails an orphan indexable
page, a cluster page with fewer than 4 content sources or 2 sibling links, and any link to a
missing, redirected, slashless, relative or non-canonical URL. `/qa-build-gate` §8 has the full list.

## What `@ishub/site-kit` gives you

| Subpath        | Symbols                                                                                 | Used here                    |
| -------------- | --------------------------------------------------------------------------------------- | ---------------------------- |
| `./contact`    | `telHref`, `whatsappHref`, `phoneDisplay`                                               | via `lib/site.ts`            |
| `./seo`        | `localBusinessJsonLd`, `serviceJsonLd`, `faqJsonLd`, `breadcrumbJsonLd`, `jsonLdScript` | via `lib/structured-data.ts` |
| `./analytics`  | `gtmHeadSnippet`, `gtmNoScriptSrc`, `trackEvent`                                        | yes — `app/layout.tsx`       |
| `./media`      | `mediaUrl`, `srcsetFor`, `ogImageMeta`, `preloadPropsFor`                               | **only `ogImageMeta`**       |
| `./components` | `SiteImage` (Cloudflare `/cdn-cgi/image` srcset)                                        | local `src` only — no srcset |
| `./types`      | `SiteManifest` and friends                                                              | yes                          |

`./media` and `./components` only became available on the Aug-3 kit — see the trap below. Every
`<img>` is a `SiteImage` with a local path: the page images (`components/images/`, CLAUDE.md §15) and
the logo (`lib/brand.ts`, Navbar and Footer). Zero `next/image`.

## The site-kit staleness trap

`@ishub/site-kit` is a `file:` tarball, now **vendored in-repo** at
`vendor/ishub-site-kit-0.0.0.tgz` — matching the rest of the fleet.

It used to point **straight at the hub** (`file:../Israeli services sites/packages/site-kit/…`), and
that caused three separate problems worth remembering, because the shape recurs:

1. npm caches `file:` tarballs **by the integrity hash recorded in `package-lock.json`**. On
   2026-08-16 the lock still pinned the July tarball, so a newer hub tarball on disk was ignored —
   `import { ogImageMeta } from "@ishub/site-kit"` failed to compile _even after_
   `rm -rf node_modules/@ishub && npm install`.
2. `ops/deploy-site.ps1`'s `Update-VendoredKit` step requires `vendor\ishub-site-kit-0.0.0.tgz`, so it
   **did nothing here** — the deploy script's cache-buster did not protect this site.
3. A path outside the repo cannot resolve on a CI runner, so `npm ci` was impossible and there could
   be no CI at all.

Vendoring fixes all three. **Symptom to recognise:** a symbol that exists in the hub source is
reported "not exported" at build time. That is a stale install, not a code error.

**Taking a new kit build:**

```bash
powershell -File "c:/Users/robiu/antigravity/Projects/Israeli services sites/ops/bump-site-kit.ps1" -Confirm
npm install
grep -A3 '"node_modules/@ishub/site-kit"' package-lock.json   # integrity must change
ls node_modules/@ishub/site-kit/src/                          # expect media/ and components/
```

## RTL is mechanically enforced

`scripts/preflight-rtl-check.mjs` scans `app/`, `components/`, `content/` and **exits 1** on physical
direction utilities. It runs in three places: `npm run preflight`, `.githooks/pre-commit`
(`core.hooksPath=.githooks`), and a PostToolUse hook after every Write/Edit.

It does **not** scan `lib/` or `data/`. See `/hebrew-rtl`.

## Commands

```
npm run dev · build · start · lint · typecheck · format · format:check · preflight · gate
npm run images:check · images:status · dev:images · links:check · live:remind
```

There is **no** `image:optimize` script here.

Build gate — `npm run gate` runs exactly this:
`npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build`

`npm run build` carries its own gates: `prebuild` checks the live-kit copies, registers and schedule
and writes the CSP hashes; `postbuild` checks the built live surfaces and the CSP hashes, then runs
the page-images gate and, last, the link-graph gate. CI (`.github/workflows/ci.yml`) runs the five
steps, then asserts the export: route and sitemap floors (49 / 45), sitemap parity, `og:image` on
every page, no doubled title, a canonical, JSON-LD and one `<h1>` on every page, no JS file over
1 MB, no rating markup, every `llms.txt` link in the export, plus named steps for the page-images,
FAQ-duplication, answer-block and link-graph checks and the GTM CSP hash. Full manual gate:
`/qa-build-gate`.

## Deploy

**Cloudflare Pages project `visionsecurity`, direct upload via wrangler. Pushing to `main` deploys
nothing — `.github/workflows/ci.yml` is build-only.** Apex and `www` are both proxied CNAMEs to
`visionsecurity.pages.dev`; `www` answers 301 to the apex (checked 2026-11-14). See
`/deploy-vision-security`.

## Where to go next

`/seo-metadata` · `/schema-structured-data` · `/hebrew-rtl` · `/local-seo-il` · `/internal-linking` ·
`/conversion-cro` · `/new-service` · `/new-city` · `/new-article` · `/new-section` · `/page-imagery` ·
`/page-images-pipeline` · `/qa-build-gate` · `/deploy-vision-security`.

The acceptance bars live in `docs/`: `optimization-backlog.md`, `content-standards.md`,
`keyword-map.md`, `schema-graph.md`, `business-facts.md`.
