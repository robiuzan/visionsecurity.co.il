---
name: new-city
description: Add or fix a local-SEO city page — the data/cities.ts entry (region, intro, buildingStock, localNote, faqs, nearby), the /service-areas/[city] route, the sitemap, sibling-link and hub pickup, the ב+city Hebrew prefix, the page images a city needs before the gate passes, and keeping coverage (SITE.coreAreas / SITE.serviceAreas) and the LocalBusiness areaServed honest — with the doorway test (scripts/doorway-check.mjs, which all ten pages pass) as a hard gate before anything ships. Use when expanding coverage to a new city or deepening one of the ten pages. Triggers: "add a city", "עיר חדשה", "new service area", "cover בת ים", "this city page is thin", "doorway page", "אזורי שירות".
---

# Add or fix a city page

**Read this before adding an eleventh city.** All ten city pages pass the doorway test since
2026-08-30: `node scripts/doorway-check.mjs`, run by hand after a build, removes every city name from
every city page and compares what is left — 2026-11-14: 684–712 words per page, no pair over 85%
vocabulary overlap. An eleventh must pass it too.

Before the 2026-08-17 rebuild the template interpolated one name into ~82 Hebrew words that were
byte-identical on all ten pages: swap `תל אביב` for `חולון` and the page was complete and correct for
חולון. That is the textbook definition of a doorway page, and the penalty lands on the domain, not the
page. The gate exists so it never comes back.

**Deepening the ten still outranks adding an eleventh**: their business-side facts are still open in
`docs/business-facts.md` §F (the same service in every city, a callout fee outside the core areas). If
the ask is "add a city", say so first.

## The data model

`lib/types.ts` — every field required, so a new entry does not compile until each one is written:

```ts
export interface City {
  slug: string; // English kebab-case — the /service-areas/<slug>/ segment
  name: string; // Hebrew display name
  region: "גוש דן" | "השרון" | "מרכז הארץ"; // one of SITE.coreAreas; its ב-form is IN_AREA (lib/site.ts)
  intro: string; // the answer block: 40–60 words, "does Vision Security serve this city"
  buildingStock: string; // what the city's building stock means for an install — public facts only
  localNote: string; // one practical, city-specific working note (scheduling, coordination)
  faqs: ServiceFaq[]; // 2–3 questions that would read oddly for any other city → FAQPage
  nearby: string[]; // slugs of geographically adjacent cities (2–4)
}
```

`data/cities.ts` holds the ten entries under a header that states the content rules (city facts are
public knowledge; business facts verified-only — no prices, no response-time promises, no "we
installed at X"). `getCityBySlug`, `getNearbyCities` and `getOtherCities` follow the array. There is
no `prefixed` field — see the ב prefix below.

## The doorway test — the gate

> Replace the city name with a different city on the list. Is the page now correct and
> publishable for that city? **If yes, it does not ship.**

To pass, the entry needs **three or more** true, specific items across `intro`, `buildingStock`,
`localNote` and `faqs`, and `node scripts/doorway-check.mjs` must pass. For a low-voltage installer
those are available and cheap to confirm with the client:

- Real installations in that city — a building type, a street, an industrial zone, a school or a
  ועד בית job — only once the owner confirms one and the customer gives permission. None is confirmed
  today, and `data/cities.ts` allows no "we installed at X" reference until one is.
- Housing-stock reality: which cities are dense old walk-ups where wireless alarm wins because
  chasing walls is impossible, versus new towers where the infrastructure can be planned at
  שלד stage — that distinction is the flagship service's whole argument, per city.
- Active construction: named projects, TAMA 38 / פינוי-בינוי zones. This is where
  `construction-guidance` sells, and it is genuinely different in הרצליה vs. חולון.
- Business mix — an industrial zone, a commercial strip, a שוק — which drives CCTV and access
  control rather than home alarms.
- Municipal or ועד-בית specifics: camera bylaws, שיתוף with the עירייה, permit realities.
- Scheduling and access reality — parking, work windows, ועד approvals — never a response or lead
  time: none is confirmed (business-facts §E).

**If none of that can be said truthfully about a city, that city does not warrant a page.**
Record the decision in `docs/business-facts.md` rather than padding. Ten cities that earn their
page beat twenty that hold a keyword.

## The ב prefix

Every user-visible city string prefixes the name with a bare `ב` —
`app/service-areas/[city]/page.tsx:34, 35, 61, 62, 78, 92, 118` and the solution pages' city row
(`app/solutions/[slug]/page.tsx:218`). That is correct for all ten current entries (`בתל אביב`,
`ברמת גן`, `בהרצליה`, `בראשון לציון`) because they are all bare proper nouns. It breaks the moment
you add:

- a **region or area** rather than a city — `השרון` → `בהשרון` ✗, correct is `בשרון`;
  `הגליל` → `בגליל`; `אזור השרון` → `באזור השרון`.
- anything where the definite article contracts into the preposition.

If the new entry is not a bare city name, add `prefixed` and use
`` city.prefixed ?? `ב${city.name}` `` at every one of those sites. Do not hand-patch a single
string. Regions already have their typed ב-forms in `IN_AREA` (`lib/site.ts` — «בשרון»), and
`/service-areas/` renders its region headings through it (since 2026-11-14); a city never borrows
them.

## areaServed — not automatic

`localBusinessJsonLd()` is emitted **once, site-wide**, from `app/layout.tsx`, so every city page
already carries the business node. Its `areaServed` comes from `areaServedJsonLd()` in
`lib/structured-data.ts`: the three core regions (`SITE.coreAreas` — מרכז הארץ, גוש דן, השרון) as
`AdministrativeArea` nodes plus `Country` ישראל for the nationwide service by arrangement. The same
helper feeds every `Service` node. The ten city slugs are **not** in it, and adding an eleventh to
`data/cities.ts` does not put it there. Never rebuild it from `SITE.serviceAreas`: that list ends
with «שירות ארצי בתיאום», a way of working, not a place.

Two consequences:

1. **Coverage first.** `City.region` accepts only the three core areas — the places in
   `SITE.serviceAreas` (its fourth entry, «שירות ארצי בתיאום», is by arrangement, business-facts §K).
   A city outside them contradicts the coverage every page states (`SITE.coverageLine` in the footer,
   the contact block and the JSON-LD description). Giving it a page means a new core area, confirmed
   by the owner: `CORE_AREAS` and `IN_AREA` in `lib/site.ts`, the `City.region` union in
   `lib/types.ts`, and `CORE_AREAS_LINE` / `IN_CORE_AREAS`, which name the three areas by index.
   `coreAreas`, `serviceAreas`, `coverageLine` and `areaServed` follow `CORE_AREAS`. Never edit a
   string alone.
2. **Schema.** The city page emits `BreadcrumbList` + `FAQPage` from the entry's own `faqs`, visible
   on the page (since 2026-08-17). A city-scoped `Service` with `areaServed: { "@type": "City", name }`
   is the next step `docs/schema-graph.md` §6 names — not built yet, and only for a page that passes
   the doorway test. Never a `LocalBusiness` node per city.

## What updates automatically

| Surface                                                                                             | File                                                            | Automatic?                                      |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------- |
| Route + `generateStaticParams`                                                                      | `app/service-areas/[city]/page.tsx`                             | ✅                                              |
| Every block of the page (answer, building stock, note, services grid, FAQ, sibling rows, lead form) | `app/service-areas/[city]/page.tsx`                             | ✅ from the entry                               |
| `BreadcrumbList` + `FAQPage`                                                                        | `app/service-areas/[city]/page.tsx`                             | ✅                                              |
| `/service-areas/` grid, region list and `CollectionPage`                                            | `app/service-areas/page.tsx` (grouped by `region`)              | ✅                                              |
| Sitemap URL                                                                                         | `cityRoutes` in `app/sitemap.ts`                                | ✅                                              |
| Homepage band                                                                                       | `components/sections/ServiceAreas.tsx`                          | ✅                                              |
| Every service page and `/construction/` («איפה אנחנו מתקינים»)                                      | `ServiceCities` in `components/sections/ServiceBuyerBlocks.tsx` | ✅                                              |
| Every other city's «שאר הערים באזורי השירות» row                                                    | `getOtherCities` in `data/cities.ts`                            | ✅                                              |
| Its neighbours' «ערים נוספות באזור» row                                                             | the neighbours' `nearby` arrays                                 | ❌ by hand                                      |
| Solution pages' city row                                                                            | `cities` in `data/solutions.ts`                                 | ❌ by hand — only where that buyer is common    |
| Page images                                                                                         | the slot plan (`content/images/plan.json`, CLAUDE.md §15)       | ❌ two of its own before the images gate passes |
| `areaServed`                                                                                        | `areaServedJsonLd()` in `lib/structured-data.ts`                | ❌ regions only, never cities                   |

Because the homepage band, the service-page blocks, the hub and the city template all read
`data/cities.ts` (eight files import it), a new city is linked from the homepage, every service page,
`/construction/`, the hub and every other city page from the first build — the link-graph gate
(`npm run links:check`, in `postbuild`) confirms it: 4+ content sources, 2+ sibling links.

## Steps

1. **Confirm coverage first.** Inside the three core regions, or the owner explicitly confirms a new
   one (see above). Do not imply coverage the business cannot back.
2. **Confirm the three local facts** before writing anything. No facts → no page; log it in
   `docs/business-facts.md` and stop.
3. Add the entry to `cities` in `data/cities.ts`. English kebab-case slug, Hebrew name, the right
   `region`; keep the list grouped by region rather than appended at random. Check `getCityBySlug`
   does not already resolve it.
4. Add `prefixed` if a bare `ב` is wrong (see above).
5. Write `intro` (the 40–60-word answer block), `buildingStock`, `localNote` and 2–3 `faqs` to the
   floor in `docs/content-standards.md`. Local substance, not a longer version of the shared
   paragraphs.
6. Set `nearby` on **both** sides — a one-way edge is a modelling bug.
7. Nothing to render or wire: the template renders every field and emits `BreadcrumbList` +
   `FAQPage` from the entry.
8. Page images: a new city route fails the images gate until it carries two approved images, and no
   file may be shared with another city page. That runs through the page-images pipeline and needs the
   owner's yes (`/page-images-pipeline`).
9. Metadata comes from `generateMetadata` in the template: the title is
   `מצלמות אבטחה ומערכות אזעקה ב${city.name}` and the description is built from `SITE.name` and
   `SITE.phone`. `app/layout.tsx` already appends `| וויז'ן סקיוריטי` to every title — do not add a
   second brand token to `title`.
10. `npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build`,
    then `node scripts/doorway-check.mjs`.
11. Verify `out/service-areas/<slug>/index.html` exists **and** the URL is in `out/sitemap.xml`
    (45 URLs before your addition: 14 static + 5 services + 10 cities + 6 solutions + 10 guides).

## Checklist

- [ ] City is inside confirmed coverage (`City.region` one of the places in `SITE.serviceAreas`), or the owner confirmed a new core area and `lib/site.ts` + `lib/types.ts` changed with it.
- [ ] Three or more true, city-specific items across `intro`, `buildingStock`, `localNote` and `faqs`.
- [ ] **Passes the doorway substitution test** — the hard gate — and `node scripts/doorway-check.mjs` passes.
- [ ] `prefixed` set if a bare `ב${name}` would be wrong Hebrew.
- [ ] `nearby` set on both sides.
- [ ] `BreadcrumbList` and `FAQPage` emitted.
- [ ] Two page images of its own; the images gate passes.
- [ ] Title carries the brand exactly once.
- [ ] Route present in `out/` **and** in `out/sitemap.xml`; `npm run links:check` passes.
- [ ] Full gate green, then commit (the project commits automatically; push and deploy do not).

## Gotchas

- **Never rename a live slug.** Static export forbids `redirects()` in `next.config.mjs`; an old URL
  needs a 301 in `public/_redirects` (the edge file — `/projects/` → `/gallery/` is the precedent),
  and `notFound()` in the template means a stale inbound link 404s.
- **Do not invent a neighbourhood, a project, or a job.** Unverified → `// TODO(confirm)` +
  `docs/business-facts.md`. An invented local reference is worse than a thin page.
- **Pass `path` without a trailing slash.** `buildMetadata` builds `${SITE.url}${path}` and Next's
  `trailingSlash: true` adds the slash in the emitted canonical, matching the `url()` helper in
  `app/sitemap.ts`.
- **The RTL guard blocks the commit.** `scripts/preflight-rtl-check.mjs:17-23` bans
  `pl-/pr-/ml-/mr-/left-/right-/text-left/text-right/rounded-l-/rounded-r-/border-l-/border-r-`
  across `app/`, `components/`, `content/`, and `.githooks/pre-commit` runs it on every commit.
  `data/` is outside its scan — review a new entry by eye.
- **`noUncheckedIndexedAccess` is on.** An indexed read is `T | undefined`, and any optional field you
  add to `City` is too — guard with `?.length` before mapping, never `as`.
