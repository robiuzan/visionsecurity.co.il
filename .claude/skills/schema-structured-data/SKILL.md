---
name: schema-structured-data
description: JSON-LD on this site — the four builders in lib/structured-data.ts and the JsonLd component that emits them, the SecuritySystemInstaller node and why it carries no PostalAddress, Service and FAQPage and BreadcrumbList placement, the FAQ duplication risk across overlapping routes, the missing Article builder, and the hard gate that Review and AggregateRating never ship unsourced. Use when adding or auditing structured data. Triggers: "JSON-LD", "structured data", "schema", "rich results", "add breadcrumbs", "FAQPage", "aggregateRating", "סכמה", "why don't we have review stars".
---

# Structured data

This repo wraps the shared kit. **Never import `@ishub/site-kit/seo` in a page** — go through
`lib/structured-data.ts`, which exposes exactly four builders, and emit with
`<JsonLd data={…} />` from `components/ui/JsonLd.tsx`.

| Builder                   | Emits             | Where                                              |
| ------------------------- | ----------------- | -------------------------------------------------- |
| `localBusinessJsonLd()`   | the business node | once, `app/layout.tsx:93` — every page inherits it |
| `serviceJsonLd(service)`  | `Service`         | `/services/{slug}/`                                |
| `faqPageJsonLd(faqs)`     | `FAQPage`         | any route with visible FAQs                        |
| `breadcrumbJsonLd(items)` | `BreadcrumbList`  | nested routes                                      |

There is **no Article/BlogPosting builder.** If `/guides/` ever ships (`/new-article`), that node is
hand-written and needs review.

## The business node

`localBusinessJsonLd()` passes three deliberate overrides to the kit:

```ts
kit.localBusinessJsonLd(manifest, {
  name: SITE.nameEn, // "Vision Security" — English-primary
  alternateName: SITE.name, // "וויז'ן סקיוריטי"
  areaServed: [...SITE.serviceAreas], // an ARRAY of four regions
});
```

All three are intentional. Do not "fix" them.

Type is `SecuritySystemInstaller` (a valid `LocalBusiness` subtype) from `site.config.json`. It
carries `telephone`, `email`, `openingHoursSpecification`, `priceRange: "₪₪"`, `areaServed` and `url`.

**It carries no `PostalAddress`, because there is no street address in the manifest.** That is a
business-facts blocker, not a coding bug — record it in `docs/business-facts.md`, never invent one.

`foundedYear: 2014` **is** real. Verify `foundingDate` actually reaches the emitted node; a true fact
the schema omits is a wasted signal.

`schema.sameAs` is `[]`. Leave it empty until real profile URLs exist —
`SITE.social.googleReviews` is a `google.com/search?q=…` query URL and is **not** a profile.

## Placement

| Route                    | Nodes                                                                      |
| ------------------------ | -------------------------------------------------------------------------- |
| `/`                      | business (inherited) + `FAQPage` if FAQs are visible                       |
| `/services/{slug}/`      | `Service` + `FAQPage` (that service's own `faqs`) + `BreadcrumbList`       |
| `/service-areas/{city}/` | `BreadcrumbList` (+ `Service` only if the copy is genuinely city-specific) |
| `/faq/`                  | `FAQPage` from `data/faqs.ts`                                              |
| index pages              | `BreadcrumbList`                                                           |
| `/`, `/404`              | no breadcrumbs                                                             |

`BreadcrumbList` currently reaches **24 of 29** emitted pages. Before "fixing" the gap, confirm which
five lack it — `/` and `/404` legitimately do.

## Two things to get right

**`FAQPage` must match FAQs the visitor can actually see on that URL.** Marking up hidden Q&A is a
guidelines violation.

**Do not emit the same FAQ set on two URLs.** `/construction/` and `/services/construction-guidance/`
cover the same service from the same data. Duplicated `FAQPage` across near-duplicate routes dilutes
rather than compounds — pick one owner.

## The hard gate — reviews

`data/testimonials.ts` holds **five invented five-star testimonials** with invented customer names.
They render as visible copy. They are **correctly absent** from the JSON-LD graph, and none of the
four builders can emit a `Review` or `AggregateRating`.

```bash
grep -rl 'aggregateRating\|"@type": *"Review"' out --include=index.html   # must be empty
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
grep -rL 'application/ld+json' out --include=index.html      # expect empty
```

5. Validate the extracted JSON against schema.org and against what the page visibly says.

Target graph: `docs/schema-graph.md`. Auditor: the `schema-auditor` agent.
