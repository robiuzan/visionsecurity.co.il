---
name: new-city
description: Add or fix a local-SEO city page — the data/cities.ts entry, the /service-areas/[city] route, sitemap pickup, the ב+city Hebrew prefix, and keeping SITE.serviceAreas / LocalBusiness areaServed honest — with the doorway test as a hard gate before anything ships. Use when expanding coverage to a new city or retrofitting one of the ten template pages. Triggers: "add a city", "עיר חדשה", "new service area", "cover בת ים", "this city page is thin", "doorway page", "אזורי שירות".
---

# Add or fix a city page

**Read this before adding an eleventh city: all ten existing city pages fail the doorway test.**

`app/service-areas/[city]/page.tsx` interpolates `city.name` at **8 sites** in the file — metadata
title (`:29`), metadata description (`:30`), breadcrumb (`:44`), `PageHeader` title (`:50`) and
subtitle (`:51`), two body paragraphs (`:63`, `:68`) and the services-grid heading (`:75`) — over a
body of **~82 Hebrew words that are byte-identical on all ten pages**. Swap `תל אביב` for `חולון`
and the page is complete and correct for חולון. That is the textbook definition of a doorway page,
and the penalty lands on the domain, not the page.

**Retrofitting the ten outranks adding an eleventh.** If the ask is "add a city", say so first.

## The data model

`lib/types.ts:31-34` — two fields, and that is the problem:

```ts
export interface City {
  slug: string; // English kebab-case — the /service-areas/<slug>/ segment
  name: string; // Hebrew display name
}
```

`data/cities.ts:8-19` holds ten central-region entries with a live
`TODO(confirm)` at `data/cities.ts:4-7` saying the final list depends on the confirmed service
area. `getCityBySlug` is at `data/cities.ts:21-23`.

There is no room in this shape for anything that would make a page unique. **Passing the doorway
test requires extending the interface** — the minimum useful shape:

```ts
export interface City {
  slug: string;
  name: string;
  prefixed?: string; // "ב…" form — see below; falls back to `ב${name}`
  intro?: string[]; // 2–3 genuinely local paragraphs
  localNotes?: string[]; // ≥3 true, city-specific items — the substance
  neighborhoods?: string[];
  faqs?: ServiceFaq[]; // 1–3, city-specific → FAQPage on the page
  nearby?: string[]; // 2–4 adjacent city slugs, set on BOTH sides
}
```

All new fields optional so the ten existing entries keep compiling under `strict` +
`noUncheckedIndexedAccess`; render each block conditionally, the way
`app/services/[slug]/page.tsx:93` gates the optional `process` array.

## The doorway test — the gate

> Replace the city name with a different city on the list. Is the page now correct and
> publishable for that city? **If yes, it does not ship.**

To pass, `localNotes` needs **three or more** true, specific items. For a low-voltage installer
those are available and cheap to confirm with the client:

- Real installations in that city — a building type, a street, an industrial zone, a school or a
  ועד בית job, with permission.
- Housing-stock reality: which cities are dense old walk-ups where wireless alarm wins because
  chasing walls is impossible, versus new towers where the infrastructure can be planned at
  שלד stage — that distinction is the flagship service's whole argument, per city.
- Active construction: named projects, TAMA 38 / פינוי-בינוי zones. This is where
  `construction-guidance` sells, and it is genuinely different in הרצליה vs. חולון.
- Business mix — an industrial zone, a commercial strip, a שוק — which drives CCTV and access
  control rather than home alarms.
- Municipal or ועד-בית specifics: camera bylaws, שיתוף with the עירייה, permit realities.
- Travel and response reality at that distance — but only if it is actually true.

**If none of that can be said truthfully about a city, that city does not warrant a page.**
Record the decision in `docs/business-facts.md` rather than padding. Ten cities that earn their
page beat twenty that hold a keyword.

## The ב prefix

Every user-visible string prefixes the name with a bare `ב` (`:29`, `:30`, `:50`, `:51`, `:63`,
`:75`). That is correct for all ten current entries (`בתל אביב`, `ברמת גן`, `בהרצליה`,
`בראשון לציון`) because they are all bare proper nouns. It breaks the moment you add:

- a **region or area** rather than a city — `השרון` → `בהשרון` ✗, correct is `בשרון`;
  `הגליל` → `בגליל`; `אזור השרון` → `באזור השרון`.
- anything where the definite article contracts into the preposition.

If the new entry is not a bare city name, add `prefixed` and use `city.prefixed ?? \`ב${city.name}\``
at every one of those sites. Do not hand-patch a single string.

## areaServed — not automatic, contrary to the old version of this skill

`localBusinessJsonLd()` is emitted **once, site-wide**, from `app/layout.tsx:93`, so every city
page already carries a LocalBusiness node. Its `areaServed`
(`lib/structured-data.ts:15-21`) is spread from `SITE.serviceAreas` in `lib/site.ts:32`, which is
four **region** strings: `["מרכז הארץ", "גוש דן", "השרון", "שירות ארצי בתיאום"]`. The ten city
slugs are **not** in it and adding an eleventh to `data/cities.ts` does not put it there.

Two consequences:

1. A new city outside those four regions creates a live contradiction with its own page —
   `app/service-areas/[city]/page.tsx:69` renders `שירות זמין ב{SITE.coverageLine}`, and
   `SITE.coverageLine` (`lib/site.ts:33`) reads "מרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום".
   Either the city is inside that, or `serviceAreas` **and** `coverageLine` both need updating —
   which means confirming coverage with the client, not editing the string.
2. The city page emits only `breadcrumbJsonLd` (`app/service-areas/[city]/page.tsx:80`). It has
   no `Service` node and no `FAQPage`. Adding per-city `faqs` and emitting `faqPageJsonLd` from
   `@/lib/structured-data` is the single highest-value schema addition here.

## What updates automatically

| Surface                        | File                                        | Automatic?                      |
| ------------------------------ | ------------------------------------------- | ------------------------------- |
| Route + `generateStaticParams` | `app/service-areas/[city]/page.tsx:19-21`   | ✅                              |
| `/service-areas/` chip grid    | `app/service-areas/page.tsx:47`             | ✅                              |
| Sitemap URL                    | `app/sitemap.ts:43-46` (maps over `cities`) | ✅                              |
| Footer / navbar links          | —                                           | ❌ **cities appear in neither** |
| `areaServed`                   | `lib/site.ts:32`                            | ❌ hand-maintained              |

Only three files import `@/data/cities` (`app/sitemap.ts`, `app/service-areas/page.tsx`,
`app/service-areas/[city]/page.tsx`) — so a city page's only internal inbound link is the chip on
the index. Cross-linking city pages to each other via `nearby`, and to the six services, is the
cheapest crawl-depth win available.

## Steps

1. **Confirm coverage first.** Inside the four `SITE.serviceAreas` regions, or the client
   explicitly confirms it. Do not imply coverage the business cannot back.
2. **Confirm the three local facts** before writing anything. No facts → no page; log it in
   `docs/business-facts.md` and stop.
3. Add the entry to `cities` in `data/cities.ts`. English kebab-case slug, Hebrew name, keep the
   list grouped by region rather than appended at random. Check `getCityBySlug` does not already
   resolve it.
4. Add `prefixed` if a bare `ב` is wrong (see above).
5. Write `intro` + `localNotes` (+ `neighborhoods`, `faqs`) to the floor in
   `docs/content-standards.md`. Local substance, not a longer version of the shared paragraphs.
6. Set `nearby` on **both** sides — a one-way edge is a modelling bug.
7. Render the new blocks in `app/service-areas/[city]/page.tsx`, each conditionally. Order:
   intro → local notes → services grid → nearby cities → city FAQ → `LeadCaptureSection`.
8. Emit `faqPageJsonLd(city.faqs)` alongside the existing `breadcrumbJsonLd` at `:80`, importing
   from `@/lib/structured-data` — never from `@ishub/site-kit/seo` directly.
9. Metadata comes from `generateMetadata` (`:23-33`). Note it currently **hard-codes the phone
   number and the brand into the description string** at `:30` while `app/layout.tsx:17` already
   appends `| וויז'ן סקיוריטי` to every title — do not add a second brand token to `title`.
10. `npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build`
11. Verify `out/service-areas/<slug>/index.html` exists **and** the URL is in `out/sitemap.xml`
    (should be 28 URLs before your addition: 12 static + 6 services + 10 cities).

## Checklist

- [ ] City is inside confirmed coverage, or `serviceAreas` + `coverageLine` updated with the client.
- [ ] Three or more true, city-specific items in `localNotes`.
- [ ] **Passes the doorway substitution test** — the hard gate.
- [ ] `prefixed` set if a bare `ב${name}` would be wrong Hebrew.
- [ ] `nearby` set on both sides.
- [ ] `BreadcrumbList` emitted; `FAQPage` emitted if the city has FAQs.
- [ ] Title carries the brand exactly once.
- [ ] Route present in `out/` **and** in `out/sitemap.xml`.
- [ ] Full gate green, then commit (the project commits automatically; push and deploy do not).

## Gotchas

- **Never rename a live slug.** Static export forbids `redirects()` in `next.config.mjs`; an old
  URL needs an edge rule alongside `public/_headers`, and `notFound()` at `:38` means a stale
  inbound link 404s.
- **Do not invent a neighbourhood, a project, or a job.** Unverified → `// TODO(confirm)` +
  `docs/business-facts.md`. An invented local reference is worse than a thin page.
- **Canonical vs. sitemap trailing slash.** `lib/seo.ts:22` emits `${SITE.url}${path}` with no
  trailing slash; `app/sitemap.ts:11-13` appends one under `trailingSlash: true`. Fix globally in
  `lib/seo.ts`, not per page.
- **The RTL guard blocks the commit.** `scripts/preflight-rtl-check.mjs:18-24` bans
  `pl-/pr-/ml-/mr-/left-/right-/text-left/text-right/rounded-l-/rounded-r-/border-l-/border-r-`
  across `app/`, `components/`, `content/`, and `.githooks/pre-commit` runs it on every commit.
- **`noUncheckedIndexedAccess` is on.** New optional `City` fields are `T | undefined` at every
  read — guard with `?.length` before mapping, never `as`.
