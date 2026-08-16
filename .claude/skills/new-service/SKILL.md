---
name: new-service
description: Add or deepen a service in data/services.ts so the /services grid, the /services/[slug] detail route, the navbar dropdown, the footer column, the lead-form select, the sitemap and the Service/FAQPage/BreadcrumbList JSON-LD all update from one edit — including registering the icon key in ServiceIcon.tsx. Use when adding a service, renaming one, or retrofitting one of the six thin service pages. Triggers: "add a service", "שירות חדש", "new service page", "the service page is thin", "deepen the service copy", "per-service FAQ", "add gate automation / fire detection".
---

# Add or deepen a service

`data/services.ts` is the whole service layer. One `Service` object drives seven surfaces; there
is no per-service route file, no per-service copy file, and no CMS.

**Read this before adding a seventh service.** The existing six carry between **93 and 167 Hebrew
words** of unique text (description + tagline + audience + highlights + process + FAQ answers):

| slug                               | words | `process`  | faqs |
| ---------------------------------- | ----- | ---------- | ---- |
| `construction-guidance` (flagship) | 167   | ✅ 5 steps | 2    |
| `cctv`                             | 126   | ✅ 4 steps | 2    |
| `alarm-systems`                    | 112   | ✅ 4 steps | 2    |
| `infrastructure`                   | 96    | ❌         | 2    |
| `access-control`                   | 95    | ❌         | 2    |
| `intercom`                         | 93    | ❌         | 2    |

Every one is far under the depth floor in `docs/content-standards.md`. Three have no `process`
array at all, so `app/services/[slug]/page.tsx:93` silently skips the "איך אנחנו עובדים" section
on half the catalogue. **Deepening those six beats adding a seventh.**

## The data model

`lib/types.ts:8-29` — required unless marked optional:

```ts
export interface Service {
  slug: string; // English kebab-case — the URL segment and the sitemap key
  title: string; // Hebrew display title
  tagline: string; // one line, shown on the card and as the PageHeader subtitle
  description: string; // the opening paragraph on the detail page
  icon: string; // key into iconMap in components/ui/ServiceIcon.tsx
  audience: string; // "למי זה מתאים" aside
  highlights: string[]; // rendered as a 2-col checklist
  process?: string[]; // optional numbered steps — omit and the section disappears
  faqs: ServiceFaq[]; // { question, answer }[] → FaqAccordion + FAQPage schema
  flagship?: boolean; // adds the "שירות הדגל" star badge on ServiceCard
}
```

`ServiceFaq` is `{ question: string; answer: string }` (`lib/types.ts:3-6`) — **not** `{ q, a }`.

Array order in `data/services.ts:7` is display order everywhere. `flagship: true` is set on
exactly one entry today (`data/services.ts:41`) and `components/sections/ServiceCard.tsx:13,16`
is the only consumer — it changes the ring colour and adds the badge, nothing else.

## Register the icon key — the silent-failure step

`icon` is typed `string`, **not a union**. `components/ui/ServiceIcon.tsx:21` is
`iconMap[name] ?? Shield`, so a key that isn't in the map at
`components/ui/ServiceIcon.tsx:5-12` compiles, lints, typechecks, builds, and ships a generic
grey shield on the card and the detail hero. TypeScript will not catch this. Add the entry:

```ts
// components/ui/ServiceIcon.tsx
import { Flame } from "lucide-react";
const iconMap: Record<string, LucideIcon> = {
  "construction-guidance": HardHat,
  // …
  "fire-detection": Flame, // ← the new key, matching Service.icon exactly
};
```

Convention: the icon key equals the slug for all six current services. Keep it.

## What updates automatically

Add one object and these follow with no further edits — verified by grep:

| Surface                                          | File                                      |
| ------------------------------------------------ | ----------------------------------------- |
| Home + `/services/` grid                         | `components/sections/ServicesGrid.tsx:22` |
| Card                                             | `components/sections/ServiceCard.tsx`     |
| Detail route + `generateStaticParams`            | `app/services/[slug]/page.tsx:24-26`      |
| Navbar dropdown (desktop + mobile)               | `components/layout/Navbar.tsx:67`, `:129` |
| Footer service column                            | `components/layout/Footer.tsx:87-89`      |
| Lead-form `<select>`                             | `components/forms/LeadForm.tsx:208-212`   |
| Sitemap                                          | `app/sitemap.ts:38-41`                    |
| `Service` + `BreadcrumbList` + `FAQPage` JSON-LD | `app/services/[slug]/page.tsx:168-170`    |

Sitemap pickup is genuinely automatic for services — `app/sitemap.ts:38` maps over `services`.
Only `staticPaths` (`app/sitemap.ts:18-31`) is hand-maintained; you do not touch it here.

## Structured data

`app/services/[slug]/page.tsx:168-170` already emits all three. `serviceJsonLd`
(`lib/structured-data.ts:23-29`) feeds `title`, `description` and `slug` to the kit builder —
so a weak `description` is a weak `Service` node. `faqPageJsonLd` is emitted only when
`faqs.length > 0`, which is the cheapest schema win per service. Import the builders from
`@/lib/structured-data`, **never** from `@ishub/site-kit/seo` directly — the wrappers carry the
manifest and the English-primary `name`/`alternateName` split.

## The depth bar

`docs/content-standards.md` sets the word floor. The gate on top of it:

> **Swap the service title for another of the six. Does the page still read correctly?**
> If yes, it is a template, not a service page.

What creates real depth for a low-voltage installer — none of it invented, all of it confirmable
with the client:

- **What is actually installed** — camera type and count logic, wired vs. wireless and when each
  wins, cable class, cabinet standard. `alarm-systems` already does this well in one FAQ
  ("באתר בנייה נעדיף חוטי; בנכס קיים, אלחוטי חוסך שבירות") — that is the register to match.
- **Timing** — when in a build this service must happen (before closing walls, after plaster).
  This is the flagship's whole argument; the other five inherit it.
- **What's included and excluded** — the top pre-purchase question, currently answered nowhere.
- **When this is the wrong answer** — honest disqualification is disproportionately trusted.
- **Handover** — app setup, training, what happens on a power cut, who to call.

Brands must come from `BRANDS` in `lib/site.ts:61` (Hikvision, Dahua, Provision-ISR, Risco, Ajax,
Pima, Commax). Do not name a brand outside that list.

## Steps

1. **Confirm it is a real, separately-sold service.** Six with depth beat nine that paraphrase.
2. Append the object to `services` in `data/services.ts`. Flagship-first ordering; the flagship
   stays first. Confirm `getServiceBySlug` (`data/services.ts:190-192`) does not already resolve
   the slug.
3. **Add the `icon` key to `iconMap`** in `components/ui/ServiceIcon.tsx:5-12`. Do not skip —
   nothing will fail if you do.
4. Write `highlights` (4 is the house count, filling two rows), `audience`, and `process` — give
   the new service a `process` even though it is optional; three of six are missing one and it
   costs the page a section.
5. Write 2+ service-specific FAQs. Not generic ones — a question that would read oddly on any
   other service page.
6. Metadata is derived, not authored: `generateMetadata`
   (`app/services/[slug]/page.tsx:28-38`) builds the description as
   `` `${tagline} ${description}`.slice(0, 160) ``. **Write the first ~160 characters of
   `tagline + description` so they survive that truncation as a whole sentence.**
   `app/layout.tsx:17` appends `| וויז'ן סקיוריטי` — never put the brand in `title`.
7. Only if the service needs a bespoke landing page (as the flagship has at `/construction`)
   add `app/<slug>/page.tsx` **and** its path to `staticPaths` in `app/sitemap.ts:18-31`.
8. `npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build`
9. Verify `out/services/<slug>/index.html` exists and the URL is in `out/sitemap.xml`.

## Checklist

- [ ] Entry appended to `data/services.ts`, slug English kebab-case and unique.
- [ ] `icon` key registered in `components/ui/ServiceIcon.tsx` — not falling through to `Shield`.
- [ ] `highlights` (4), `audience`, `process`, and 2+ specific `faqs` all present.
- [ ] Passes the service-title substitution test.
- [ ] `tagline + description` reads cleanly when cut at 160 chars.
- [ ] No brand outside `BRANDS`; no price, warranty term, or response time invented.
- [ ] `Service` + `BreadcrumbList` + `FAQPage` all present in the built HTML.
- [ ] Route present in `out/` **and** in `out/sitemap.xml`.
- [ ] Full gate green, then commit (the project commits automatically; push and deploy do not).

## Gotchas

- **Renaming a slug is a breaking change.** `app/construction/page.tsx:46` hard-codes
  `getServiceBySlug("construction-guidance")` and calls `notFound()` on a miss — under
  `output: "export"` that turns the flagship landing page into a build-time 404. There are no
  `redirects()` in a static export either: an old URL needs a `public/_headers`-style rule at the
  Cloudflare edge, not `next.config.mjs`.
- **`title` is the lead-form option value.** `components/forms/LeadForm.tsx:210` sets
  `value={service.title}`, so renaming a title silently changes what lands in the Web3Forms
  submission and breaks any downstream matching on old leads.
- **Canonical vs. sitemap trailing slash.** `lib/seo.ts:22` builds `${SITE.url}${path}` with no
  trailing slash while `app/sitemap.ts:11-13` appends one, against `trailingSlash: true`. Your new
  page inherits that mismatch — fix it globally in `lib/seo.ts`, not per page.
- **`noUncheckedIndexedAccess` is on.** Any `services[0]` you write is `Service | undefined`;
  narrow it, never `as`. Zero `any`.
- **The RTL guard blocks the commit, not just the build.** `scripts/preflight-rtl-check.mjs:18-24`
  bans `pl-/pr-/ml-/mr-/left-/right-/text-left/text-right/rounded-l-/rounded-r-/border-l-/border-r-`
  across `app/`, `components/`, `content/`, and `.githooks/pre-commit` runs it on every commit.
- Anything unverified goes in as `// TODO(confirm)` plus a line in `docs/business-facts.md` —
  never as confident copy.
