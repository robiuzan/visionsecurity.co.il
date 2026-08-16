# Schema graph — target JSON-LD

What the structured-data graph should look like, and where it currently differs.
`schema-structured-data` builds against this file; `schema-auditor` validates against it.

All nodes come from the four builders in `lib/structured-data.ts` and are emitted via
`components/ui/JsonLd.tsx`. Never inline JSON-LD in a page; never import `@ishub/site-kit/seo`
directly.

Audited against the built export on **2026-08-16**.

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

| Route                                                  | Target                                              | Emitted today                                           |
| ------------------------------------------------------ | --------------------------------------------------- | ------------------------------------------------------- |
| `/`                                                    | business + `FAQPage`                                | ✅ business + `FAQPage`                                 |
| `/services/{slug}/`                                    | `Service` + `FAQPage` + `BreadcrumbList`            | ✅ all three                                            |
| `/service-areas/{city}/`                               | `BreadcrumbList` (+ `FAQPage` once city FAQs exist) | ⚠️ `BreadcrumbList` only                                |
| `/services/`, `/service-areas/`                        | `BreadcrumbList`                                    | ✅                                                      |
| `/construction/`                                       | `Service` + `FAQPage` + `BreadcrumbList`            | ⚠️ verify — overlaps `/services/construction-guidance/` |
| `/about/` `/projects/` `/reviews/` `/faq/` `/contact/` | `BreadcrumbList` (+ `FAQPage` on `/faq/`)           | ✅                                                      |
| `/legal/*`                                             | `BreadcrumbList`                                    | ❌ **absent on all three**                              |
| `/404`                                                 | none                                                | ✅ none                                                 |

The business node is emitted from `app/layout.tsx`, so **every** page inherits it. That is intended.

**`BreadcrumbList` reaches 24 of 29 pages.** The five without it are `/`, `/404/` — both correct — and
`/legal/privacy/`, `/legal/accessibility/`, `/legal/terms/`, which are nested two levels deep and
**should** have it. That is the one concrete breadcrumb gap.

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
| `image` / `logo`            | ❌ the site ships no raster imagery; the manifest's OG asset could serve here                                    |
| `description`               | ❌ absent — a one-sentence Hebrew description would strengthen entity resolution                                 |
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

**Never emit the same FAQ set on two URLs.** `/construction/` and `/services/construction-guidance/`
target the same service from the same data — decide which owns the `FAQPage`.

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

## 7. Article schema

`lib/structured-data.ts` has **no Article/BlogPosting builder**, and no editorial route exists. When
`/guides/` ships (`/new-article`), add a builder rather than inlining, and include `headline`,
`datePublished`, `dateModified`, `author`, `publisher` → `@id` of the business, and `mainEntityOfPage`.

`author` needs a real named person — see [business-facts.md](business-facts.md) §B. An invented author
is the same class of problem as an invented testimonial.

---

## 8. Verification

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
