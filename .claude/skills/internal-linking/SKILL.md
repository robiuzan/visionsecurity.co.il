---
name: internal-linking
description: Keep Vision Security's link graph whole across its 47 content routes — the link-graph gate (scripts/link-graph-check.mjs in postbuild and CI: zero orphans, links only to canonical pages, every cluster page linked from 4+ pages' content and linking 2+ siblings), the all-siblings blocks for services, solutions and cities (relevance first, never trimmed to 2–4), serviceHref and the /construction/ canonical with its /services/construction-guidance/ twin as an expected orphan, service↔city and nearby-city links, in-copy [text](/path/) links in guides, descriptive Hebrew anchors, and the manual orphan check against ./out. Triggers: "internal linking", "orphan pages", "עמודים יתומים", "קישורים פנימיים", "why isn't the city page indexed", "related services", "navigation", "breadcrumbs", "link equity".
---

# Internal linking

Forty-seven content routes, and **nothing is orphaned**. Since 2026-11-14 that is asserted, not
assumed: `scripts/link-graph-check.mjs` reads the built export and fails the build when the graph
breaks. The defect this skill was first written for — `/service-areas/` and all ten city pages
reachable from nothing but `sitemap.xml` — was fixed on 2026-08-17; the gate exists so the next gap
fails a build instead of waiting for an audit.

## Route inventory

| Group     | Count | Source                                                                                                  |
| --------- | ----- | ------------------------------------------------------------------------------------------------------- |
| Static    | 15    | 14 in `staticPaths` (`app/sitemap.ts`, hand-maintained); `/legal/terms/` is noindex and left out        |
| Services  | 6     | `data/services.ts` — English slugs, flagship first; its `/services/` twin is not in the sitemap (below) |
| Cities    | 10    | `data/cities.ts`                                                                                        |
| Solutions | 6     | `data/solutions.ts`                                                                                     |
| Guides    | 10    | `data/guides.ts`                                                                                        |
| **Total** | 47    | + `/contact/thank-you/` (noindex) + the 404 → 49 emitted `index.html`; 45 `<url>` in `sitemap.xml`      |

## The gate — `scripts/link-graph-check.mjs`

Runs in `postbuild` (after the images gate), as `npm run links:check`, and as a named CI step. Over
every `out/**/index.html` it fails on:

1. **A link that does not resolve to a canonical page** — a relative href, a missing route, a path
   without the trailing slash, a redirect source in `out/_redirects`, or a page whose canonical points
   elsewhere or that has no canonical.
2. **An orphan** — an indexable page (no robots `noindex`, self-canonical) that no other indexable page
   links.
3. **A thin cluster page.** Every page of the four clusters — services (with `/construction/`), cities,
   solutions, guides — must be linked from the visible content of at least **4** other indexable pages
   (`MIN_CONTENT_SOURCES`) and link at least **2** of its own siblings from its content
   (`MIN_SIBLINGS`).
4. **A cluster page the checks would skip** — one that is noindex or not self-canonical, unless it is
   a twin whose canonical is a page of the same cluster (the flagship's), or a cluster with no
   indexable page.

"Content" means inside `<main>`, outside the breadcrumb trail and outside the live-kit updates strip.
Header, footer and the live bar count for orphan-hood only: a link every page carries says nothing
about topic.

Today (2026-11-14): `Link graph: 49 pages, 45 indexable` — fewest content sources / fewest siblings
linked: services 24 / 5, cities 19 / 9, solutions 10 / 5, guides 5 / 2.

## The graph today

- **Chrome.** `NAV_LINKS` (with `/service-areas` and `/pricing`) and the services dropdown; the
  footer's quick links (with `/solutions`, `/service-areas`, `/guides`) and its services column —
  `lib/site.ts`, `Navbar.tsx`, `Footer.tsx`.
- **Every service link goes through `serviceHref(service)`** (`lib/utils.ts`, since 2026-11-14) —
  `/construction/` for the flagship, never its twin: navbar (desktop + mobile), footer, `ServiceCard`,
  the hero picker, the related-service chips, guides, solutions, `/pricing/`. The gallery's tiles send
  the flagship to `/construction/` on their own.
- **Service page and `/construction/`** → **all five sibling services** («שירותים נוספים») + «לכל
  השירותים» → `/services/` (`RelatedServices`), and **all ten cities** («איפה אנחנו מתקינים»,
  `ServiceCities`) — both in `components/sections/ServiceBuyerBlocks.tsx`.
- **Service page** → its guides and property types (`relatedGuides`, `relatedSolutions`, rendered by
  `RelatedReading`), and `/pricing/` from the cost sentence (`CostAndChecklist`); only
  `/services/cctv/` also links the camera-cost guide.
- **City page** → its 2–4 true neighbours («ערים נוספות באזור»), then **every other city** («שאר
  הערים באזורי השירות») + «לכל אזורי השירות» (`nearby`, `getOtherCities` in `data/cities.ts`), and
  the six services (`ServicesGrid`) — `app/service-areas/[city]/page.tsx`.
- **Solution page** → its services, guides and cities, then **the five other solutions** («סוגי נכסים
  נוספים») + «לכל סוגי הנכסים» — `app/solutions/[slug]/page.tsx`.
- **Guide** → in-copy `[text](/path/)` links (58 in `data/guides.ts`, rendered by
  `lib/inline-links.tsx`), «השירותים הרלוונטיים», «מדריכים נוספים» (`relatedGuides`) + «לכל
  המדריכים» — `app/guides/[slug]/page.tsx`.
- **Homepage** → the hub and all ten cities (the `ServiceAreas` band); under the FAQ, `/faq/`, three
  guides (titles from `data/guides.ts`) and `/guides/` — `app/page.tsx`.

**The sibling rule.** The small clusters — 6 services, 6 solutions, 10 cities — link **every**
sibling, the most relevant first; guides link their curated `relatedGuides`. The gate enforces a floor
of 2 siblings and 4 content sources, with no upper bound. **Do not trim these rows back to 2–4
links**, the older target: in a cluster this small, every sibling cut is a page left with fewer ways
in.

Census of internal hrefs written in source (excluding `tel:`/`mailto:`/`wa.me`):

```bash
grep -rhoE 'href=(\{`|")/[^"`}]*' app components --include=*.tsx | sed 's/href=[{"`]*//' | sort | uniq -c
```

Links built from `serviceHref()`, `NAV_LINKS` or the footer's `quickLinks` do not appear in it — read
the table above, or `out/`, for those.

## 1. The service-areas cluster — ✅ reconnected 2026-08-17

`/service-areas` is in `NAV_LINKS` and the footer's quick links, the homepage band links the hub and
all ten cities, and every service page links all ten. The footer's coverage line (`SITE.coverageLine`
next to the `MapPin`) is still plain text — linking it to `/service-areas/` is optional now that the
quick links carry the hub.

If a new hub is added, give it the same treatment: navbar or footer, plus a band or row on `/`. A hub
the gate can only reach through `sitemap.xml` fails it as an orphan.

## 2. Relevance-ordered related services — ✅ 2026-08-17, all five siblings since 2026-11-14

The old block took `services.filter(...).slice(0, 3)` in array order, so `access-control` and
`infrastructure` received no sibling link at all. It was replaced by the relevance map in
`data/services.ts`:

```ts
const RELATED_SERVICES: Record<string, string[]> = {
  cctv: ["alarm-systems", "intercom", "access-control", "infrastructure", "construction-guidance"],
  "alarm-systems": ["cctv", "access-control", "infrastructure"],
  intercom: ["access-control", "cctv", "infrastructure"],
  "access-control": ["intercom", "alarm-systems", "infrastructure"],
  infrastructure: ["cctv", "alarm-systems", "access-control"],
  "construction-guidance": ["infrastructure", "cctv", "access-control"],
};
```

`getRelatedServices(slug)` returns the curated list first, then **appends every service the list
leaves out**, so each service page and `/construction/` shows all five siblings, the closest first.
The pairings are real (intercom↔access-control share the building-entrance job;
infrastructure↔construction-guidance share the pre-concrete planning job). A new service joins every
block automatically, at the end; give it a place in the lists where it is genuinely relevant.

The chips are `next/link` (`RelatedServices`), so every href carries the trailing slash. The raw
``<a href={`/services/${slug}`}>`` that once cost a redirect hop per click was replaced on 2026-08-17.

## 3. Service ↔ city cross-links — ✅ 2026-08-17, every sibling city since 2026-11-14

- Every **service** page (and `/construction/`, since 2026-11-14) links all ten cities through
  `ServiceCities`, after the coverage line.
- Every **city** page links its 2–4 true neighbours first — `nearby` in `data/cities.ts`, chosen
  geographically (רמת גן↔גבעתיים, רעננה↔כפר סבא, הרצליה↔רעננה, חולון↔ראשון לציון), never by array
  index — then every other city via `getOtherCities()`, so each city links all nine siblings and
  `/service-areas/netanya/` is reached from all nine.
- The six services render on every city page through `ServicesGrid`.

## 4. Contextual in-copy links — ✅ in the guides since 2026-11-13

Guide paragraphs, intros and bullets carry `[visible words](/internal/path/)` markup, rendered by
`renderInlineLinks()` in `lib/inline-links.tsx` (58 links in `data/guides.ts` today). Only a
root-relative path with a trailing slash becomes a link; any other link markup fails the build, so a
stray bracket can never ship or become an outbound link. Service pages link `/pricing/` from inside
their cost sentence.

Still open: city, solution and flagship prose carries no in-sentence link — `city.intro`,
`buildingStock` and the solution copy render as plain text, and `FlagshipSpotlight` links
`/construction/` only from its button. Those pages rely on their link blocks.

Anchor rules:

- ✅ `<Link href="/services/alarm-systems/">מערכות אזעקה ומיגון לבית ולעסק</Link>`
- ✅ `<Link href="/service-areas/petah-tikva/">מצלמות אבטחה בפתח תקווה</Link>`
- ❌ "לחצו כאן", "למידע נוסף", "לפרטים נוספים" as the _only_ anchor text, a bare URL.

`ServiceCard.tsx` shows "לפרטים נוספים", but the whole card is the `<Link>` and the `<h3>` service
title sits inside it — the accessible name and the crawlable anchor text both include the title. That
one is fine; don't "fix" it.

## 5. The flagship's two URLs — ✅ resolved

`app/construction/page.tsx` calls `getServiceBySlug("construction-guidance")`, so `/construction/` and
`/services/construction-guidance/` describe the same service from the same data. Since 2026-08-17
the twin canonicalises to `/construction/` (`buildMetadata` `path` in `app/services/[slug]/page.tsx`)
and `app/sitemap.ts` leaves it out; it emits no `Service` or `FAQPage` node, only its breadcrumbs.
Since 2026-11-14 **nothing links it**: every service link goes through `serviceHref()`, and the gate
fails any link to a page whose canonical is elsewhere.

The twin is still emitted. It is therefore an **expected orphan** in any manual orphan list, next to
`/404/` and `/contact/thank-you/`; the gate does not flag it, because a non-canonical page is not
indexable. Collapsing it into a 301 would need a `public/_redirects` entry (static export forbids
`redirects()`) — an option, not done. Never point a new link at the twin.

## 6. Breadcrumbs — already correct, keep it that way

`components/sections/Breadcrumbs.tsx` renders `<nav aria-label="פירורי לחם">` with an `<ol>`, and
every page builds **one** `breadcrumbs` array and feeds it to both `PageHeader` and `breadcrumbJsonLd`
(`lib/structured-data.ts`, which adds the trailing slash to every item URL) — see
`app/services/[slug]/page.tsx` and `app/service-areas/[city]/page.tsx`. Markup and graph cannot drift.
Preserve that pattern in any new route.

Four exceptions to tidy: `app/services/page.tsx` and the three `app/legal/*/page.tsx` pages write the
crumbs literal twice — once for `PageHeader` and again for the JSON-LD. Hoist each to a `const` like
every other page does.

## Zero-orphan check by hand

The gate is the check of record. This set difference is the quick cross-check, and the one that also
lists noindex and non-canonical pages. `trailingSlash: true` means every route is a directory with an
`index.html`. Build first — `./out` is gitignored and may not exist.

```bash
npm run build

# every emitted route
find out -name index.html | sed 's|^out||; s|index.html$||' | sort > /tmp/routes.txt

# every internally linked href, normalised to a trailing slash — the live bar and cards stripped
# first: they are sitewide chrome on every page (CLAUDE.md §14), and their links would mask an orphan
find out -name index.html -print0 \
  | xargs -0 perl -0777 -ne 's/<div class="live-topbar".*?<\/div><\/div>//gs; s/<div class="live-dialogs".*?<\/dialog><\/div>//gs; print' \
  | grep -o 'href="/[^"]*"' | sed 's|href="||; s|"$||; s|[^/]$|&/|' | sort -u > /tmp/linked.txt

comm -23 /tmp/routes.txt /tmp/linked.txt
```

Today it prints exactly three paths, all expected: `/404/`, `/contact/thank-you/` (noindex) and
`/services/construction-guidance/` (the flagship twin). Anything else has no inbound internal link.

## Checklist

- [ ] `npm run links:check` passes (it also runs in `postbuild` and CI).
- [ ] `/service-areas/` stays in the footer **and** the navbar; the ten cities stay one hop from `/`.
- [ ] `SITE.coverageLine` in the footer is a link, not a label — optional since the quick links carry the hub.
- [ ] Every service link uses `serviceHref()`; nothing links `/services/construction-guidance/`.
- [ ] Related services follow `RELATED_SERVICES`, and every service page and `/construction/` lists all five siblings (`getRelatedServices`).
- [ ] Sibling chips use `<Link>`, never a raw `<a>`.
- [ ] Every service page links all ten cities; every city page links its 2–4 neighbours first, then every other city; every solution page links the five others.
- [ ] The twin keeps canonicalising to `/construction/` and stays out of the sitemap.
- [ ] At least two contextual in-copy links per content page, with descriptive Hebrew anchors.
- [ ] New routes were added to `app/sitemap.ts` `staticPaths` in the same commit.
- [ ] The manual orphan check prints only `/404/`, `/contact/thank-you/` and `/services/construction-guidance/`.
- [ ] `npm run preflight` passes — the RTL guard bans `left-`/`right-`, which a hand-rolled dropdown or "nearby" panel will trip.

## Gotchas

- **All internal hrefs need the trailing slash.** `next/link` adds it under `trailingSlash: true`; a
  raw `<a href="/services/cctv">` does not, and eats a redirect. The gate fails a slashless href.
- **`staticPaths` in `app/sitemap.ts` is hand-maintained.** Services, cities, solutions and guides are
  generated from `data/*`, but a new static route builds, renders, and is absent from the sitemap until
  CI's sitemap-parity step catches it. Adding a link is not the same as adding the route to the sitemap;
  do both.
- **Static export forbids `redirects()` and `rewrites()`** (`output: "export"` in `next.config.mjs`).
  Anything that looks like a redirect has to be a `public/_redirects` entry served by the Cloudflare
  Pages edge — and the gate fails a link to a redirect source.
- **Adding links to a thin page does not fix the thin page.** A new city must pass the doorway test
  first (`/new-city`, `node scripts/doorway-check.mjs`) — otherwise you are just routing crawl budget
  into duplicates.
- The navbar's `isActive` check (`Navbar.tsx`) uses `pathname.startsWith(href)`, so a new top-level
  route that shares a prefix with an existing one will light up two nav items at once.
