# Schema graph — target JSON-LD

What the structured-data graph should look like, and where it currently differs.
`schema-structured-data` builds against this file; `schema-auditor` validates against it.

All nodes come from the seven builders in `lib/structured-data.ts` and are emitted via
`components/ui/JsonLd.tsx`. Never inline JSON-LD in a page; never import `@ishub/site-kit/seo`
directly.

Audited against the built export on **2026-08-16**; re-audited after Sprint 1 on **2026-08-30**.

---

## 1. `@id` scheme

One canonical business node, referenced by everything else rather than repeated:

```
https://visionsecurity.co.il/#business     the SecuritySystemInstaller
```

`Service.provider` already points at it correctly:

```json
"provider": { "@type": "SecuritySystemInstaller", "@id": "https://visionsecurity.co.il/#business" }
```

Keep it that way. A `provider` that inlines the whole business inflates every page and creates
conflicting copies of the entity.

---

## 2. Node per route type

Re-audited against the export on **2026-08-30**, after Sprint 1.

| Route                                                   | Target                                                | Emitted today                                                         |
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

The business node is emitted from `app/layout.tsx`, so **every** page inherits it. That is intended,
and it is why `about: { "@id": …/#business }` on a `CollectionPage` always resolves.

**`BreadcrumbList` reaches 40 of 43 pages.** The three without it are `/`, `/404/` and
`/contact/thank-you/` — all correct. **The `/legal/*` gap recorded in the 2026-08-16 audit is closed.**

---

## 3. The business node

Emitted today, and mostly right:

```json
{
  "@type": "SecuritySystemInstaller",
  "@id": "https://visionsecurity.co.il/#business",
  "name": "Vision Security",
  "alternateName": "וויז'ן סקיוריטי",
  "url": "https://visionsecurity.co.il",
  "telephone": "+972556601006",
  "email": "info@visionsecurity.co.il",
  "foundingDate": "2014",
  "priceRange": "₪₪",
  "areaServed": [ 4 × AdministrativeArea ],
  "openingHoursSpecification": [ Su–Th 08:00–18:00, Fr 08:00–13:00 ],
  "knowsLanguage": "he"
}
```

**Deliberate, do not "fix":** English-primary `name` with Hebrew `alternateName`; `areaServed` as an
array of four `AdministrativeArea` nodes.

**Confirmed present:** `foundingDate: "2014"` — the site's one hard authority fact does reach the
graph.

**Missing, and why:**

| Property                    | Status                                                                                                           |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `address` (`PostalAddress`) | ❌ no street address exists in the manifest — [business-facts.md](business-facts.md) §A1. **Do not invent one.** |
| `sameAs`                    | ❌ `schema.sameAs` is `[]` — no external profile exists. Leave empty until one does. §B                          |
| `image`                     | ✅ **present** — the manifest OG asset, set in `localBusinessJsonLd()`. `logo` still absent.                     |
| `description`               | ✅ **present** — one Hebrew sentence, hand-set in `localBusinessJsonLd()`; every fact in it verified.            |
| `aggregateRating`           | ❌ **correctly absent.** See §4                                                                                  |
| `geo`, `hasMap`             | ❌ blocked on the address decision                                                                               |

---

## 4. Gating rules — the hard ones

**`Review` and `AggregateRating` never ship without a verifiable public source.**

```bash
grep -rl 'aggregateRating\|"@type": *"Review"' out --include=index.html   # must be empty
```

`data/testimonials.ts` holds five invented five-star testimonials with invented customer names. They
render as visible copy and are **correctly absent** from the graph — none of the four builders can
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

### Two accepted overlaps, on file

The checker carries an `ACCEPTED` list so a known, reasoned overlap does not mask a new one. Both
current entries are single questions shared between `/faq/` and a service page:

| Question                       | URLs                                 | Why it stands                                                                         |
| ------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------- |
| מאיזה מרחק אפשר לצפות במצלמות? | `/faq/` · `/services/cctv/`          | The service-page answer is strictly better — it names the internet-connection caveat. |
| חוטי או אלחוטי — מה עדיף?      | `/faq/` · `/services/alarm-systems/` | The service page distinguishes new-build from existing property.                      |

**Why they are not simply deleted from `/faq/`:** that page sits at **261 unique words** with no
floor in [content-standards.md](content-standards.md), and cutting two Q&A blocks would take it to
roughly 220 — thin for a standalone indexable route. **Degrading a page to tidy a minor schema
overlap is the wrong trade.**

The real fix is to _replace_ them on `/faq/` with genuinely general questions, which is copywriting,
not schema — roadmap **Sprint 2**. Nothing goes on the `ACCEPTED` list without a reason and a route
out; it is not a silencer.

**Never state a gated fact in schema.** No warranty term, licence, certification or price that
[business-facts.md](business-facts.md) has not confirmed.

---

## 5. The one real inconsistency

The business node emits `areaServed` as **four separate** `AdministrativeArea` nodes. The `Service`
nodes emit it as **one** node whose `name` is the entire comma-joined coverage line:

```json
"areaServed": { "@type": "AdministrativeArea", "name": "מרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום" }
```

`localBusinessJsonLd()` passes `areaServed: [...SITE.serviceAreas]` explicitly; `serviceJsonLd()`
passes nothing, so the kit falls back to the manifest's single `schema.areaServed` string. "מרכז הארץ,
גוש דן, השרון ושירות ארצי בתיאום" is not the name of an administrative area.

**Fix:** pass the same array from `serviceJsonLd()` so both agree.

---

## 6. City-page schema

Today a city page carries only `BreadcrumbList` + the inherited business node — which is defensible
while the pages remain templated. **Do not add a per-city `LocalBusiness` node.** Ten `LocalBusiness`
nodes for one business with one (absent) address is entity spam, and it is a common local-SEO
mistake.

Once a city page carries genuinely local content (`content-standards.md` §2), add:

- `FAQPage` for its city-specific questions, and
- `Service` with `areaServed` scoped to that city.

Not before — schema should describe substance that exists, never substitute for it.

---

## 7. Article schema — shipped

`articleJsonLd()` exists in `lib/structured-data.ts` and emits on all four `/guides/{slug}/` routes.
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
- `areaServed` = the same four `AdministrativeArea` nodes as everywhere else (§5)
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

# breadcrumbs everywhere they belong
for f in $(find out -name index.html); do grep -q 'BreadcrumbList' "$f" || echo "${f#out}"; done
# expect only /index.html and /404/index.html

# node census
grep -rho '"@type": *"[A-Za-z]*"' out --include=index.html | sort | uniq -c | sort -rn

# nothing fabricated
grep -rl 'aggregateRating\|"@type": *"Review"' out --include=index.html   # expect empty
```

Then extract and parse each page's JSON-LD and check it against what the page visibly says.
