---
name: schema-structured-data
description: JSON-LD on this site — the seven builders in lib/structured-data.ts (localBusinessJsonLd, serviceJsonLd, solutionJsonLd, collectionPageJsonLd, faqPageJsonLd, breadcrumbJsonLd, articleJsonLd) and the JsonLd component that emits them, the HomeAndConstructionBusiness node (areaServed from one helper — three regions + Country ישראל, never the nationwide line as an area — the emergency contactPoint, the logo URL) and why it carries no PostalAddress, per-route placement of Service, Article, CollectionPage, FAQPage and BreadcrumbList, the one-owner rule for every FAQ set, and the hard gate that Review and AggregateRating never ship unsourced. Use when adding or auditing structured data. Triggers: "JSON-LD", "structured data", "schema", "rich results", "add breadcrumbs", "FAQPage", "aggregateRating", "סכמה", "why don't we have review stars".
---

# Structured data

This repo wraps the shared kit. **Never import `@ishub/site-kit/seo` in a page** — go through
`lib/structured-data.ts`, which exposes seven builders, and emit with `<JsonLd data={…} />` from
`components/ui/JsonLd.tsx`.

| Builder                        | Emits                                                     | Where                                                                       |
| ------------------------------ | --------------------------------------------------------- | --------------------------------------------------------------------------- |
| `localBusinessJsonLd()`        | the business node (`@id …/#business`)                     | once, in `app/layout.tsx` — every page inherits it                          |
| `serviceJsonLd(service, opts)` | `Service`                                                 | the five `/services/{slug}/` pages, and `/construction/` (`url` overridden) |
| `solutionJsonLd(solution)`     | `Service` (`serviceType` = the short property name)       | the six `/solutions/{slug}/` pages                                          |
| `collectionPageJsonLd(input)`  | `CollectionPage` + `ItemList`                             | the four hubs: `/services/`, `/service-areas/`, `/solutions/`, `/guides/`   |
| `faqPageJsonLd(faqs)`          | `FAQPage`                                                 | routes with visible FAQs — 24 pages                                         |
| `breadcrumbJsonLd(items)`      | `BreadcrumbList` (adds the trailing slash to each item)   | 46 of 49 pages                                                              |
| `articleJsonLd(guide)`         | `Article` (author and publisher = the business, by `@id`) | the ten `/guides/{slug}/` pages                                             |

The kit has no Article or CollectionPage builder, so `articleJsonLd` and `collectionPageJsonLd` are
hand-written here; the other five wrap the kit. Every `Service` node's `provider` points at the
business `@id`.

## The business node

`localBusinessJsonLd()` passes three overrides to the kit, then sets four properties on the node it
returns:

```ts
const node = kit.localBusinessJsonLd(manifest, {
  name: SITE.nameEn, // "Vision Security" — the English brand, for entity matching
  alternateName: SITE.name, // "וויז'ן סקיוריטי" — the site itself is Hebrew
  logo: "/brand/logo-on-light.png", // a plain URL string; the kit makes it absolute
});
node.areaServed = areaServedJsonLd(); // three AdministrativeArea + Country ישראל
node.description = `…`; // built from lib/site.ts — ✅ facts only
node.contactPoint = { "@type": "ContactPoint", contactType: "emergency" /* … */ };
node.image = ogUrl; // the manifest's OG share card
```

All of them are deliberate. Do not "fix" them:

- **`@type` is `HomeAndConstructionBusiness`**, from the manifest's `schema.type` — set in the roster
  and synced on 2026-11-14 (never edit `site.config.json`). schema.org has no `SecuritySystemInstaller`
  type; that earlier value was invalid. The kit puts the same type on every `Service.provider`. Do not
  switch to `Electrician`: it implies a licence `docs/business-facts.md` §D does not record.
- **`areaServed`** comes from one helper, `areaServedJsonLd()`, used by the business node **and every
  `Service` node** (services, `/construction/`, solutions): the three core regions (`SITE.coreAreas` —
  מרכז הארץ, גוש דן, השרון) as `AdministrativeArea` nodes, plus `{ "@type": "Country", "name": "ישראל" }`
  for «שירות ארצי בתיאום». The nationwide line is a way of working, not a place — **never** pass
  `[...SITE.serviceAreas]`, which ends with it and would emit it as an area name. «בתיאום» lives in the
  description.
- **`contactPoint`** — name «שירות חירום 24/7» (`EMERGENCY_LINE`), `contactType: "emergency"`,
  `telephone` +972556601006, `hoursAvailable` all seven days 00:00–23:59, `availableLanguage` "he". **No
  response time**: none is confirmed (business-facts §K). `openingHoursSpecification` keeps the office
  hours.
- **`logo`** — `https://visionsecurity.co.il/brand/logo-on-light.png` (`public/brand/`, see
  `assets/brand/README.md`), the owner's artwork: never under `/images/`, never an `ImageObject`. It is
  not a §15 rendering, and the images gate checks that no rendering reaches the graph.
- **`description`** — built from `lib/site.ts`, never typed: the services and audiences «מאז
  ${SITE.founded}», «אזורי שירות: ${SITE.coverageLine}», then the 24/7 line, the 1-year warranty and
  the free survey, in that order. Every fact in it is ✅ in business-facts.

So the node carries `name`, `alternateName`, `url`, `telephone`, `email`, `foundingDate`, `logo`,
`priceRange: "₪₪"`, `areaServed`, `openingHoursSpecification`, `knowsLanguage`, `description`,
`contactPoint` and `image`.

**It carries no `PostalAddress`, because there is no street address in the manifest.** That is a
business-facts blocker, not a coding bug — record it in `docs/business-facts.md`, never invent one.
With a valid LocalBusiness subtype, Google's Rich Results Test reports the missing `address` (required
for LocalBusiness rich results). That is expected until business-facts §A1 is answered.

`foundingDate` "2014" ships from the manifest's `foundedYear`. business-facts §A marks it ✅, but the
roster still lists `foundedYear` as unconfirmed (`docs/manifest-assumptions.md`) — add no new placement
of the year until the owner confirms it.

`schema.sameAs` is `[]`. Leave it empty until real profile URLs exist —
`SITE.social.googleReviews` is a `google.com/search?q=…` query URL and is **not** a profile.

## Placement

| Route                               | Nodes (besides the inherited business node)                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `/`                                 | none — `/faq/` owns the `FAQPage` for the same questions                                                                      |
| `/services/{slug}/` (five)          | `Service` + `FAQPage` (that service's own `faqs`) + `BreadcrumbList`                                                          |
| `/construction/`                    | `Service` (url `/construction/`) + `FAQPage` + `BreadcrumbList` — the flagship's one owner                                    |
| `/services/construction-guidance/`  | `BreadcrumbList` only — it canonicalises to `/construction/`                                                                  |
| `/service-areas/{city}/`            | `BreadcrumbList` + `FAQPage` (the city's own FAQs); a city-scoped `Service` is the open next step (`docs/schema-graph.md` §6) |
| `/solutions/{slug}/`                | `Service` + `FAQPage` + `BreadcrumbList`                                                                                      |
| `/guides/{slug}/`                   | `Article` + `BreadcrumbList` — guides carry no FAQ                                                                            |
| `/faq/`, `/pricing/`                | `FAQPage` + `BreadcrumbList`                                                                                                  |
| the four hubs                       | `CollectionPage` + `BreadcrumbList`                                                                                           |
| other inner pages                   | `BreadcrumbList` (`/about/`, `/contact/`, `/gallery/`, `/reviews/`, `/legal/*`)                                               |
| `/`, `/404/`, `/contact/thank-you/` | no breadcrumbs                                                                                                                |

`BreadcrumbList` reaches **46 of 49** emitted pages; `/`, `/404/` and `/contact/thank-you/` correctly
have none. Its item URLs end in `/` (`breadcrumbJsonLd` adds the slash — before 2026-11-14 every item
below the root named a slashless URL that 308-redirects).

## Two things to get right

**`FAQPage` must match FAQs the visitor can actually see on that URL.** Marking up hidden Q&A is a
guidelines violation.

**Do not emit the same FAQ set on two URLs — every set has one owner.** `/faq/` owns the general
questions the homepage accordion also shows, so `/` emits no `FAQPage`; `/construction/` owns the
flagship's, so its twin `/services/construction-guidance/` emits none. CI runs
`scripts/faq-duplication-check.mjs`, which fails on any question marked up on two URLs; its `ACCEPTED`
list is empty, and an entry needs a recorded reason and a route out. Duplicated `FAQPage` across
near-duplicate routes dilutes rather than compounds.

## The hard gate — reviews

`data/testimonials.ts` holds **five invented five-star testimonials** with invented customer names.
They render as visible copy. They are **correctly absent** from the JSON-LD graph, and none of the
seven builders can emit a `Review` or `AggregateRating`.

```bash
grep -rl 'aggregateRating\|"@type": *"Review"' out --include=index.html   # must be empty — CI fails otherwise
```

Putting them into structured data converts a content problem into a **Google policy violation** and is
a **stop-ship** in `/qa-build-gate`. Review rich results require reviews that actually exist, from
identifiable customers, ideally with a public source. Until those exist, this site ships no review
markup. There is no shortcut here and you should not look for one.

## Adding a node

1. Add or extend a builder in `lib/structured-data.ts` — never inline JSON-LD in a page.
2. Source every value from `manifest`, `SITE` or `data/*`. If a value is unavailable, omit the
   property; do not guess.
3. Emit with `<JsonLd data={…} />`.
4. Rebuild and inspect the emitted HTML, not the builder:

```bash
grep -rho '"@type": *"[A-Za-z]*"' out --include=index.html | sort | uniq -c | sort -rn
grep -rL 'application/ld+json' out --include=index.html      # expect empty (CI fails otherwise)
```

5. Validate the extracted JSON against schema.org and against what the page visibly says.

Target graph: `docs/schema-graph.md`. Auditor: the `schema-auditor` agent.
