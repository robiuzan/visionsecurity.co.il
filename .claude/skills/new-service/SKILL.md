---
name: new-service
description: Add or deepen a service in data/services.ts so the /services grid, the /services/[slug] detail route, the hero's service picker, the navbar dropdown, the footer column, the lead-form select, the sibling «שירותים נוספים» blocks, the sitemap and the Service/FAQPage/BreadcrumbList JSON-LD all update from one edit — including the answer block, «בקצרה» (atAGlance), costDrivers, buyerChecklist, relatedGuides/relatedSolutions and metaDescription, and registering the icon key in ServiceIcon.tsx. Use when adding a service, renaming one, or deepening one of the six service pages. Triggers: "add a service", "שירות חדש", "new service page", "the service page is thin", "deepen the service copy", "per-service FAQ", "add gate automation / fire detection".
---

# Add or deepen a service

`data/services.ts` is the whole service layer. One `Service` object drives every surface in the
table below; there is no per-service route file, no per-service copy file, and no CMS.

**Read this before adding a seventh service.** The six were deepened on 2026-08-23 and given their
buyer blocks on 2026-11-13. Each now carries every block `docs/content-standards.md` §3 requires,
and all six clear the §1 floor of 450 unique words (548–656, measured 2026-08-30):

| slug                               | `process` | faqs | `costDrivers` | `buyerChecklist` | `atAGlance.duration` |
| ---------------------------------- | --------- | ---- | ------------- | ---------------- | -------------------- |
| `construction-guidance` (flagship) | 5 steps   | 5    | 4             | 6                | —                    |
| `cctv`                             | 4 steps   | 5    | 5             | 6                | ✅                   |
| `alarm-systems`                    | 4 steps   | 5    | 5             | 6                | ✅                   |
| `intercom`                         | 4 steps   | 5    | 5             | 6                | ✅                   |
| `access-control`                   | 5 steps   | 5    | 5             | 6                | —                    |
| `infrastructure`                   | 5 steps   | 5    | 5             | 6                | —                    |

A seventh service must arrive at that bar, not below it: a thin seventh page is worse than none.
`duration` appears only where the owner confirmed one (the one-day home install, business-facts
§E1).

## The data model

`lib/types.ts:8-67` — required unless marked optional (the order below is the page's, not the
file's):

```ts
export interface Service {
  slug: string; // English kebab-case — the URL segment and the sitemap key
  title: string; // Hebrew display title — the H1, and the lead-form option value
  shortTitle: string; // the hero's service-picker label, e.g. "מצלמות אבטחה"
  tagline: string; // one line, shown on the card and as the PageHeader subtitle
  metaDescription: string; // 140–160 chars (keyword-map.md §5), written — never derived
  answerQuestion: string; // the question-form <h2> of the answer block
  answer: string; // the answer block: 40–60 words, verified facts only (content-standards §5)
  atAGlance: {
    includes: string; // «בקצרה»: what the job includes, one line
    priceBasis: string; // what the price is built from — never a number (business-facts §E)
    duration?: string; // only where the owner confirmed one (business-facts §E1)
  };
  description: string; // the paragraph under «בקצרה»; also the Service node's description
  icon: string; // key into iconMap in components/ui/ServiceIcon.tsx
  highlights: string[]; // "מה כולל השירות" — a 2-col checklist
  scope: string; // "איך זה עובד בפועל" — equipment class, typical install, what is not included
  whenYouNeedIt: string[]; // "מתי זה נכון לכם", written for this service's actual buyer
  process?: string[]; // "איך אנחנו עובדים" — optional in the type, present on all six
  costDrivers: string[]; // «כמה זה עולה — ממה נגזר המחיר»: drivers, never a price
  buyerChecklist: string[]; // «מה לבדוק לפני שבוחרים מתקין» — never a licence, insurance or standard point
  audience: string; // "למי זה מתאים" aside
  faqs: ServiceFaq[]; // { question, answer }[] → FaqAccordion + FAQPage schema
  relatedGuides: string[]; // guide slugs, relevance order (2–3)
  relatedSolutions: string[]; // solution slugs, relevance order (2–3)
  flagship?: boolean; // the flagship — see below
}
```

`ServiceFaq` is `{ question: string; answer: string }` (`lib/types.ts:3-6`) — **not** `{ q, a }`.
The warranty and free-survey phrases, the area and the phone are never typed per service: write
them through `trustFactText()`, `IN_CORE_AREAS` and `SITE` from `lib/site.ts`, as the six do (the
header of `data/services.ts` notes the one exception: four `metaDescription`s keep the short «אחריות
שנה» to stay within 160 characters).

Array order in `data/services.ts:11` is display order everywhere. `flagship: true` is set on
exactly one entry (`data/services.ts:98`), and it does more than the badge:
`components/sections/ServiceCard.tsx:13,16` adds the ring and the «שירות הדגל» badge;
`serviceHref()` (`lib/utils.ts:19-21`) sends every link to `/construction/`; the detail page
canonicalises to `/construction/` and emits no `Service` or `FAQPage` node
(`app/services/[slug]/page.tsx:47`, `:247-251`); and `app/sitemap.ts:51` leaves it out.

## Register the icon key — the silent-failure step

`icon` is typed `string`, **not a union**. `components/ui/ServiceIcon.tsx:37` is
`iconMap[name] ?? Shield`, so a key that isn't in the map at
`components/ui/ServiceIcon.tsx:19-34` compiles, lints, typechecks, builds, and ships a generic
shield on the card and the detail page. TypeScript will not catch this. Add the entry:

```ts
// components/ui/ServiceIcon.tsx
import { Flame } from "lucide-react";
const iconMap: Record<string, LucideIcon> = {
  "construction-guidance": HardHat,
  // …
  "fire-detection": Flame, // ← the new key, matching Service.icon exactly
};
```

Convention: the icon key equals the slug for all six current services (and for the six solutions,
which share the map). Keep it.

## What updates automatically

Add one object and these follow with no further edits — verified by grep:

| Surface                                                        | File                                                                                                              |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Home + `/services/` grid                                       | `components/sections/ServicesGrid.tsx:22`                                                                         |
| Card                                                           | `components/sections/ServiceCard.tsx`                                                                             |
| Hero service picker (`shortTitle`)                             | `components/sections/Hero.tsx:154`                                                                                |
| Detail route + `generateStaticParams`                          | `app/services/[slug]/page.tsx:31-33`                                                                              |
| Navbar dropdown (desktop + mobile)                             | `components/layout/Navbar.tsx:81`, `:149`                                                                         |
| Footer service column                                          | `components/layout/Footer.tsx:111-113`                                                                            |
| Lead-form `<select>`                                           | `components/forms/LeadForm.tsx:195-199`                                                                           |
| «שירותים נוספים» on the other service pages + `/construction/` | `getRelatedServices` (`data/services.ts:561`) → `RelatedServices` in `components/sections/ServiceBuyerBlocks.tsx` |
| `/services/` hub `ItemList`                                    | `app/services/page.tsx:115`                                                                                       |
| `/pricing/` per-service list                                   | `app/pricing/page.tsx:137`                                                                                        |
| Sitemap                                                        | `app/sitemap.ts:50-54`                                                                                            |
| `Service` + `BreadcrumbList` + `FAQPage` JSON-LD               | `app/services/[slug]/page.tsx:247-251`                                                                            |

Sitemap pickup is genuinely automatic for services — `app/sitemap.ts:50` maps over `services`.
Only `staticPaths` (`app/sitemap.ts:27-42`) is hand-maintained; you do not touch it here.
`getRelatedServices` appends any service that the curated `RELATED_SERVICES` lists
(`data/services.ts:551`) leave out, so a new service appears on every sibling page at once — add it
to those lists where it is relevant, so it does not always sort last.

## Structured data

`app/services/[slug]/page.tsx:247-251` already emits all three. `serviceJsonLd`
(`lib/structured-data.ts:84-101`) feeds `title`, `description` and `slug` to the kit builder —
so a weak `description` is a weak `Service` node — and sets the same `areaServed` as the business
node (the three core regions plus Country ישראל). `faqPageJsonLd` is emitted only when
`faqs.length > 0`, which is the cheapest schema win per service. Import the builders from
`@/lib/structured-data`, **never** from `@ishub/site-kit/seo` directly — the wrappers carry the
manifest, the shared `areaServed` and the trailing-slash breadcrumb URLs.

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
- **What's included and excluded** — the top pre-purchase question. Each of the six answers it in
  `atAGlance.includes` and in a `scope` that ends with «לא כלול: …»; a new service must too.
- **When this is the wrong answer** — honest disqualification is disproportionately trusted.
- **Handover** — app setup, training, what happens on a power cut, who to call.

Brands must come from `BRANDS` in `lib/site.ts:136` (Hikvision, Dahua, Provision-ISR, Risco, Ajax,
Pima, Commax) — brands we install, never an authorisation. Do not name a brand outside that list.

## Steps

1. **Confirm it is a real, separately-sold service.** Six with depth beat nine that paraphrase.
2. Append the object to `services` in `data/services.ts`. Flagship-first ordering; the flagship
   stays first. Confirm `getServiceBySlug` (`data/services.ts:540-542`) does not already resolve
   the slug.
3. **Add the `icon` key to `iconMap`** in `components/ui/ServiceIcon.tsx:19-34`. Do not skip —
   nothing will fail if you do.
4. Write the answer block (`answerQuestion` + a 40–60-word `answer`), `atAGlance` (no `duration`
   until business-facts §E1 confirms one), `scope`, `whenYouNeedIt`, `highlights` (4 is the house
   count, filling two rows), `audience` and `process` — give the new service a `process` even though
   it is optional; all six existing services have one, and without it the page loses a section.
5. Write `costDrivers` (no number, no range — business-facts §E) and `buyerChecklist` (only points
   the business itself meets), then `relatedGuides` and `relatedSolutions` (2–3 slugs each, relevance
   order) and add the slug to the relevant `RELATED_SERVICES` lists.
6. Write 3–5 service-specific FAQs (content-standards §3). Not generic ones — a question that would
   read oddly on any other service page.
7. Metadata is authored, not derived: `generateMetadata` (`app/services/[slug]/page.tsx:35-49`) uses
   `service.title` and `service.metaDescription`. **Write `metaDescription` at 140–160 characters**
   (keyword-map.md §5): the offer, the area, the differentiator, the phone, confirmed facts only, in
   a template literal that takes the phone from `SITE.phone`. `app/layout.tsx:19` appends
   `| וויז'ן סקיוריטי` — never put the brand in `title`.
8. Only if the service needs a bespoke landing page (as the flagship has at `/construction`)
   add `app/<slug>/page.tsx` **and** its path to `staticPaths` in `app/sitemap.ts:27-42`.
9. `npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build`
   (`npm run gate`) — the build's `postbuild` includes the page-images and link-graph gates.
10. Verify `out/services/<slug>/index.html` exists, the URL is in `out/sitemap.xml`, and
    `node scripts/answer-block-check.mjs` still passes every required route.

## Checklist

- [ ] Entry appended to `data/services.ts`, slug English kebab-case and unique.
- [ ] `icon` key registered in `components/ui/ServiceIcon.tsx` — not falling through to `Shield`.
- [ ] `answerQuestion` + a 40–60-word `answer`, `atAGlance`, `scope` (with what is not included),
      `whenYouNeedIt`, `highlights` (4), `audience`, `process`, `costDrivers`, `buyerChecklist`,
      3–5 specific `faqs`, and 2–3 `relatedGuides` / `relatedSolutions` all present.
- [ ] Passes the service-title substitution test.
- [ ] `metaDescription` is 140–160 characters and states only confirmed facts.
- [ ] No brand outside `BRANDS`; no price, warranty term, or response time invented.
- [ ] `Service` + `BreadcrumbList` + `FAQPage` all present in the built HTML.
- [ ] Route present in `out/` **and** in `out/sitemap.xml`.
- [ ] Full gate green, then commit (the project commits automatically; push and deploy do not).

## Gotchas

- **Renaming a slug is a breaking change.** `app/construction/page.tsx:70-72` hard-codes
  `getServiceBySlug("construction-guidance")` and calls `notFound()` on a miss — under
  `output: "export"` that turns the flagship landing page into a build-time 404. There are no
  `redirects()` in a static export either: an old URL needs a 301 line in `public/_redirects` at the
  Cloudflare edge (it already carries `/projects/` → `/gallery/`), not `next.config.mjs`. The
  link-graph gate then fails any internal link left on the old URL. The slug is also referenced from
  `data/guides.ts` (`relatedServices`), `data/solutions.ts` (`services`), `RELATED_SERVICES` and the
  page-image plan and manifest (`content/images/`), which key on the route.
- **`title` is the lead-form option value.** `components/forms/LeadForm.tsx:196` sets
  `value={service.title}`, so renaming a title silently changes what lands in the Web3Forms
  submission and breaks any downstream matching on old leads.
- **Canonical.** `lib/seo.ts:23` builds `${SITE.url}${path}` without a slash, and Next adds it under
  `trailingSlash: true`, so the emitted canonical already matches the sitemap's `<loc>` byte for
  byte. Nothing to fix per page; CI fails a page with no canonical.
- **`noUncheckedIndexedAccess` is on.** Any `services[0]` you write is `Service | undefined`;
  narrow it, never `as`. Zero `any`.
- **The RTL guard blocks the commit, not just the build.** `scripts/preflight-rtl-check.mjs:17-23`
  bans `pl-/pr-/ml-/mr-/left-/right-/text-left/text-right/rounded-l-/rounded-r-/border-l-/border-r-`
  across `app/`, `components/`, `content/`, and `.githooks/pre-commit` runs it on every commit.
- Anything unverified goes in as `// TODO(confirm)` plus a line in `docs/business-facts.md` —
  never as confident copy.
