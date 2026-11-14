# Schema graph — target JSON-LD

What the structured-data graph should look like, and where it currently differs.
`schema-structured-data` builds against this file; `schema-auditor` validates against it.

All nodes come from the seven builders in `lib/structured-data.ts` and are emitted via
`components/ui/JsonLd.tsx`. Never inline JSON-LD in a page; never import `@ishub/site-kit/seo`
directly.

Audited against the built export on **2026-08-16**; re-audited after Sprint 1 on **2026-08-30**;
re-checked against the export on **2026-11-14** (business type, `areaServed`, `contactPoint`, `logo`,
the description, breadcrumb slashes).

---

## 1. `@id` scheme

One canonical business node, referenced by everything else rather than repeated:

```
https://visionsecurity.co.il/#business     the HomeAndConstructionBusiness
```

`Service.provider` already points at it correctly:

```json
"provider": { "@type": "HomeAndConstructionBusiness", "@id": "https://visionsecurity.co.il/#business" }
```

Keep it that way. A `provider` that inlines the whole business inflates every page and creates
conflicting copies of the entity.

---

## 2. Node per route type

Re-audited against the export on **2026-08-30**, after Sprint 1. The table is that audit; the line
under it is the re-check of **2026-11-14**.

| Route                                                   | Target                                                | Emitted 2026-08-30                                                    |
| ------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------- |
| `/`                                                     | business only — **no `FAQPage`**, see §4              | ✅ business (FAQ node removed 2026-08-30)                             |
| `/services/{slug}/`                                     | `Service` + `FAQPage` + `BreadcrumbList`              | ✅ all three                                                          |
| `/solutions/{slug}/`                                    | `Service` + `FAQPage` + `BreadcrumbList` — §8         | ✅ all three (added 2026-08-30)                                       |
| `/guides/{slug}/`                                       | `Article` + `BreadcrumbList` — §7                     | ✅ both                                                               |
| `/service-areas/{city}/`                                | `BreadcrumbList` (+ `FAQPage` once city FAQs exist)   | ⚠️ `BreadcrumbList` only                                              |
| `/services/` `/solutions/` `/service-areas/` `/guides/` | `CollectionPage` + `ItemList` + `BreadcrumbList` — §9 | ✅ all three (added 2026-08-30)                                       |
| `/construction/`                                        | `Service` + `FAQPage` + `BreadcrumbList`              | ✅ — owns the flagship node; the `/services/` twin canonicalises here |
| `/about/` `/gallery/` `/reviews/` `/faq/` `/contact/`   | `BreadcrumbList` (+ `FAQPage` on `/faq/`)             | ✅                                                                    |
| `/pricing/`                                             | `FAQPage` + `BreadcrumbList`                          | ✅ both                                                               |
| `/legal/*`                                              | `BreadcrumbList`                                      | ✅ present on all three                                               |
| `/404`, `/contact/thank-you/`                           | none                                                  | ✅ none                                                               |

**Re-checked 2026-11-14:** every row holds except `/service-areas/{city}/`. All ten city pages emit
`BreadcrumbList` + `FAQPage` — the city FAQs, since the 2026-08-17 rebuild; the 2026-08-30 row missed
them (§6). `FAQPage` is on 24 pages: the five service pages, `/construction/`, the six solutions, the
ten cities, `/pricing/` and `/faq/`, with no question on two URLs (§4). The flagship's `/services/`
twin emits `BreadcrumbList` only.

The business node is emitted from `app/layout.tsx`, so **every** page inherits it. That is intended,
and it is why `about: { "@id": …/#business }` on a `CollectionPage` always resolves.

**`BreadcrumbList` reaches 46 of 49 pages** (2026-11-14; 40 of 43 on 2026-08-30). The three without
it are `/`, `/404/` and `/contact/thank-you/` — all correct. **The `/legal/*` gap recorded in the
2026-08-16 audit is closed.** Every crumb `item` ends in `/`: `breadcrumbJsonLd()` adds the slash, so
a crumb names the canonical URL, never the 308 hop. Before 2026-11-14, 78 crumb URLs pointed at the
slashless redirect source.

---

## 3. The business node

Emitted on every page by `localBusinessJsonLd()` (re-checked against the export on 2026-11-14):

```json
{
  "@type": "HomeAndConstructionBusiness",
  "@id": "https://visionsecurity.co.il/#business",
  "name": "Vision Security",
  "alternateName": "וויז'ן סקיוריטי",
  "url": "https://visionsecurity.co.il",
  "telephone": "+972556601006",
  "email": "info@visionsecurity.co.il",
  "foundingDate": "2014",
  "logo": "https://visionsecurity.co.il/brand/logo-on-light.png",
  "priceRange": "₪₪",
  "areaServed": [ 3 × AdministrativeArea (מרכז הארץ, גוש דן, השרון), Country ישראל ],
  "openingHoursSpecification": [ Su–Th 08:00–18:00, Fr 08:00–13:00 ],
  "knowsLanguage": "he",
  "description": three sentences, see below,
  "contactPoint": { ContactPoint — emergency, +972556601006, all 7 days 00:00–23:59, "he" },
  "image": the manifest OG asset
}
```

**Deliberate, do not "fix":** `name` is the English brand and `alternateName` the Hebrew one, so both
spellings match the same entity — the site itself is Hebrew (`<html lang="he">`); `areaServed` is the
three core regions as `AdministrativeArea` nodes plus `Country` ישראל, from one helper.

- **`@type`** — `HomeAndConstructionBusiness`, a schema.org `LocalBusiness` subtype, from the
  manifest's `schema.type` (set in the hub roster and synced into `site.config.json` on 2026-11-14).
  The kit uses it on `#business` and on every `Service.provider`. Change it in the roster and sync —
  never in `site.config.json` or `lib/`. Until 2026-11-14 it was `SecuritySystemInstaller`, which is
  not a schema.org type, so no page carried a valid LocalBusiness entity. Not `Electrician`: that
  type implies an electrician's licence, and [business-facts.md](business-facts.md) §D records none.
- **`areaServed`** — `areaServedJsonLd()`, the one list for the business node and every `Service`
  node: `SITE.coreAreas` (מרכז הארץ, גוש דן, השרון) as `AdministrativeArea` nodes, plus
  `{ "@type": "Country", "name": "ישראל" }` standing for «שירות ארצי בתיאום» (business-facts §F,
  §K). `Country` is a schema.org subtype of `AdministrativeArea`. «בתיאום» is carried by the
  description; the nationwide line is a way of working, never an area name (§5).
- **`contactPoint`** — one `ContactPoint` for the 24/7 emergency line (business-facts §K): `name` =
  `EMERGENCY_LINE` («שירות חירום 24/7»), `contactType: "emergency"`, `telephone` = the main number,
  `hoursAvailable` all seven days 00:00–23:59 (Google's all-day convention),
  `availableLanguage: "he"`. No response time and no `areaServed` on it — neither is confirmed.
  `openingHoursSpecification` keeps the office hours (§A).
- **`logo`** — a plain URL string, `https://visionsecurity.co.il/brand/logo-on-light.png`: the owner's
  on-light lockup, served from `public/brand/` (`assets/brand/README.md`). It is the owner's artwork,
  not a CLAUDE.md §15 rendering — never under `/images/`, never an `ImageObject` (the images gate
  checks both).
- **`description`** — built in `localBusinessJsonLd()` from `lib/site.ts`, three sentences in this
  order: (1) what the business plans and installs, for whom, «מאז ${SITE.founded}»; (2) «אזורי שירות:
  ${SITE.coverageLine}»; (3) `EMERGENCY_LINE`, the warranty, then the free survey — «שירות חירום
  24/7, אחריות שנה על ההתקנה ועל הציוד וסיור ואפיון בנכס ללא עלות.» The warranty goes before the
  survey: after «ללא עלות», «ואחריות שנה» would read as one more thing the customer goes without.
  Every clause is ✅ (business-facts §A, §D, §F, §K); it names no price, licence, insurer or response
  time.
- **`foundingDate`** — `"2014"`, from `SITE.founded` (business-facts §A ✅). The roster still lists
  `foundedYear` for the owner's confirmation ([manifest-assumptions.md](manifest-assumptions.md)), so
  add no new placement of the year until it is confirmed.
- **`image`** — the manifest OG asset, the same URL crawlers already see in `og:image`.

**Missing, and why:**

| Property                    | Status                                                                                                                                                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `address` (`PostalAddress`) | ❌ no street address exists in the manifest — [business-facts.md](business-facts.md) §A1. **Do not invent one.** With a valid LocalBusiness type, Google's Rich Results Test reports the missing `address` (it is required there): expected until §A1 is answered. |
| `sameAs`                    | ❌ `schema.sameAs` is `[]` — no external profile exists. Leave empty until one does. §B                                                                                                                                                                            |
| `aggregateRating`           | ❌ **correctly absent.** See §4                                                                                                                                                                                                                                    |
| `geo`, `hasMap`             | ❌ blocked on the address decision                                                                                                                                                                                                                                 |

---

## 4. Gating rules — the hard ones

**`Review` and `AggregateRating` never ship without a verifiable public source.**

```bash
grep -rl 'aggregateRating\|"@type": *"Review"' out --include=index.html   # must be empty
```

`data/testimonials.ts` holds five invented five-star testimonials with invented customer names. They
render as visible copy and are **correctly absent** from the graph — none of the seven builders can
emit them. Moving them in converts a content problem into a **Google policy violation** and is a
stop-ship in `/qa-build-gate`.

**`FAQPage` must match FAQs visible on that same URL.** Marking up hidden Q&A is a guidelines
violation.

**Never emit the same FAQ set on two URLs.** Two cases have arisen, both now resolved:

1. **`/` and `/faq/`** both rendered `data/faqs.ts` and both emitted `FAQPage` — all **7** questions
   were in the graph twice. **Fixed 2026-08-30:** `/faq/` owns the node; the homepage keeps the
   visible accordion and emits nothing. The visible content was never the problem.
2. **`/construction/` and `/services/construction-guidance/`** target the same service from the same
   data. `/construction/` owns both the `Service` and the `FAQPage`; the twin canonicalises to it and
   is excluded from the sitemap.

> **The rule generalises:** when two routes render the same question, the one whose _primary purpose_
> is that question owns the node. **Enforced, not just documented** — `scripts/faq-duplication-check.mjs`
> compares every `FAQPage` node pairwise across the export and runs in CI after the build:
>
> ```bash
> npm run build && node scripts/faq-duplication-check.mjs
> ```

### The two accepted overlaps — history; `ACCEPTED` is empty

The checker carries an `ACCEPTED` list so a known, reasoned overlap does not mask a new one. It is
empty today (`scripts/faq-duplication-check.mjs`; the run prints «0 accepted overlap(s) on file»). It
held two entries on 2026-08-30, each a single question shared between `/faq/` and a service page:

| Question                       | URLs                                 | Why it stood                                                                          |
| ------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------- |
| מאיזה מרחק אפשר לצפות במצלמות? | `/faq/` · `/services/cctv/`          | The service-page answer is strictly better — it names the internet-connection caveat. |
| חוטי או אלחוטי — מה עדיף?      | `/faq/` · `/services/alarm-systems/` | The service page distinguishes new-build from existing property.                      |

**Why they were not simply deleted from `/faq/`:** that page sat at **261 unique words** with no
floor in [content-standards.md](content-standards.md), and cutting two Q&A blocks would have taken it
to roughly 220 — thin for a standalone indexable route. **Degrading a page to tidy a minor schema
overlap is the wrong trade.**

The real fix was to _replace_ them on `/faq/` with genuinely general questions, which is copywriting,
not schema. The Sprint 2 pass did that on 2026-08-30 (`/faq/` went from 261 to 301 unique words) and
emptied the list. Nothing goes on the `ACCEPTED` list without a reason and a route out; it is not a
silencer.

**Never state a gated fact in schema.** No warranty term, licence, certification or price that
[business-facts.md](business-facts.md) has not confirmed.

---

## 5. `areaServed` — resolved

**✅ Resolved.** One helper, `areaServedJsonLd()` in `lib/structured-data.ts`, sets `areaServed` on
the business node and on every `Service` node (the five service pages, `/construction/` and the six
solutions), so the two can no longer disagree (§3).

Kept as history, for the test it set. Until 2026-08-17 the two disagreed: the business node emitted
`areaServed` as **four separate** `AdministrativeArea` nodes, while the `Service` nodes emitted
**one** node whose `name` was the entire comma-joined coverage line:

```json
"areaServed": { "@type": "AdministrativeArea", "name": "מרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום" }
```

`localBusinessJsonLd()` passed `areaServed: [...SITE.serviceAreas]` explicitly; `serviceJsonLd()`
passed nothing, so the kit fell back to the manifest's single `schema.areaServed` string. "מרכז הארץ,
גוש דן, השרון ושירות ארצי בתיאום" is not the name of an administrative area.

**Fixed 2026-08-17:** `serviceJsonLd()` passed the same four-node array (and `solutionJsonLd()` did
from 2026-08-30). **On 2026-11-14 the same test retired the fourth node**, «שירות ארצי בתיאום»: it
names a way of working, not a place. `Country` ישראל now stands for the nationwide service, and
«בתיאום» lives in the description.

**The test stays:** every `areaServed` entry names a place. Never build it from `SITE.serviceAreas`
or `SITE.coverageLine` — both end in the nationwide line.

---

## 6. City-page schema

A city page carries `BreadcrumbList` + `FAQPage` (its city-specific FAQs) + the inherited business
node. The `FAQPage` shipped with the 2026-08-17 rebuild, once the pages carried local content.
**Do not add a per-city `LocalBusiness` node.** Ten `LocalBusiness` nodes for one business with one
(absent) address is entity spam, and it is a common local-SEO mistake.

The remaining option is a `Service` with `areaServed` scoped to that city. Add it only once a city page
carries genuinely local content (`content-standards.md` §2) — schema should describe substance that
exists, never substitute for it.

> **Status 2026-11-14:** the ten pages pass the mechanical doorway check (`content-standards.md` §2),
> the per-city business facts in [business-facts.md](business-facts.md) §F are still 🔶, and no
> city-scoped `Service` has been added.

---

## 7. Article schema — shipped

`articleJsonLd()` exists in `lib/structured-data.ts` and emits on all ten `/guides/{slug}/` routes.
Hand-written, because the shared kit has no Article builder. Carries `headline`, `description`,
`inLanguage`, `datePublished`, `dateModified`, `url`, `mainEntityOfPage`, `image`, and both `author`
and `publisher`.

**`author` and `publisher` are the business entity by `@id`**, not a person, because no named person
is confirmed — [business-facts.md](business-facts.md) §B. **An invented author is the same class of
problem as an invented testimonial**, and the AEO argument for having one does not change that.

**`dateModified` must reflect a real edit.** Bumping it to look fresh fabricates a freshness signal.

---

## 8. Solution schema — shipped 2026-08-30

Each `/solutions/{slug}/` emits a `Service` node via `solutionJsonLd()`.

**Why `Service` and not something else.** A solution is the same trade scoped to a property type —
not a second business (that would be entity spam, §6) and not a `Product` (nothing here is sold as a
SKU). Six solution `Service` nodes alongside the six service `Service` nodes is **not** duplication:
they are distinct offerings addressed to distinct buyers, and all twelve point at the same
`provider` `@id`.

- `name` = the solution's `title` (the search phrase, e.g. "מצלמות אבטחה ומערכת אזעקה לבית פרטי")
- `serviceType` = the short `name` ("בית פרטי"), so the type reads as a category
- `areaServed` = `areaServedJsonLd()`, the same three `AdministrativeArea` nodes plus `Country`
  ישראל as everywhere else (§3, §5)
- `provider` = `@id` of the business — never inlined

---

## 9. Hub schema — shipped 2026-08-30

`/services/`, `/solutions/`, `/service-areas/` and `/guides/` each emit `CollectionPage` +
`ItemList` via `collectionPageJsonLd()`, alongside their existing `BreadcrumbList`.

Purely structural: it states what a hub lists and in what order. **Every item is a page that already
exists**, so nothing here can assert a fact the site does not already make.

Two rules learned building it:

1. **`about` points at `@id` `…/#business`**, which resolves because `app/layout.tsx` emits the
   business node on every page. An `@id` reference that nothing defines is worse than omitting the
   property — this is why there is **no `isPartOf`**: there is no `WebSite` node in this graph, and
   a stub one would be a dangling reference dressed up as completeness.
2. **List canonical URLs only.** The `/services/` list points the flagship at `/construction/`, not
   at `/services/construction-guidance/`, which canonicalises away and is excluded from the sitemap.

Verify no item dangles:

```bash
node -e "const fs=require('fs');let bad=0;for(const h of ['services','solutions','service-areas','guides']){const n=(fs.readFileSync('out/'+h+'/index.html','utf8').match(/<script type=\"application\/ld\+json\">([\s\S]*?)<\/script>/g)||[]).map(s=>JSON.parse(s.replace(/^<script[^>]*>/,'').replace(/<\/script>$/,''))).find(o=>o['@type']==='CollectionPage');for(const i of n.mainEntity.itemListElement)if(!fs.existsSync('out'+i.url.replace('https://visionsecurity.co.il','')+'index.html')){bad++;console.log('DANGLING '+i.url)}}console.log(bad+' dangling')"
```

---

## 10. Verification

```bash
# every page carries JSON-LD
grep -rL 'application/ld+json' out --include=index.html            # expect empty

# the business node has a real schema.org type on every page
grep -rL '"@type":"HomeAndConstructionBusiness"' out --include=index.html   # expect empty

# breadcrumbs everywhere they belong
for f in $(find out -name index.html); do grep -q 'BreadcrumbList' "$f" || echo "${f#out}"; done
# expect only /index.html, /404/index.html and /contact/thank-you/index.html

# every crumb names the slashed, canonical URL
grep -rhoE '"item":"[^"]*[^/]"' out --include=index.html            # expect empty

# node census
grep -rho '"@type": *"[A-Za-z]*"' out --include=index.html | sort | uniq -c | sort -rn

# nothing fabricated
grep -rl 'aggregateRating\|"@type": *"Review"' out --include=index.html   # expect empty
```

Then extract and parse each page's JSON-LD and check it against what the page visibly says.
