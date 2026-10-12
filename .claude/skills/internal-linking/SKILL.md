---
name: internal-linking
description: Fix and audit the link graph across Vision Security's 28 content routes — the /service-areas island that no chrome link reaches, the array-order "שירותים נוספים" block that starves access-control and infrastructure, missing service↔city cross-links, the /construction vs /services/construction-guidance split, descriptive Hebrew anchors, and a zero-orphan check against ./out. Triggers: "internal linking", "orphan pages", "עמודים יתומים", "קישורים פנימיים", "why isn't the city page indexed", "related services", "navigation", "breadcrumbs", "link equity".
---

# Internal linking

Twenty-eight content routes, and eleven of them — `/service-areas/` plus all ten city pages — have
**no inbound link from anywhere outside their own cluster**. A crawler that starts at the homepage and
follows anchors never reaches them. Only `sitemap.xml` knows they exist.

## Route inventory

| Group     | Count | Source                                                  |
| --------- | ----- | ------------------------------------------------------- |
| Static    | 12    | `app/sitemap.ts:18-31` (`staticPaths`, hand-maintained) |
| Services  | 6     | `data/services.ts` — English slugs, flagship first      |
| Cities    | 10    | `data/cities.ts:9-18`                                   |
| **Total** | 28    | + `app/not-found.tsx` → 29 emitted `index.html`         |

## Current state — verified by href census

```bash
# every internal href written in source (excluding tel:/mailto:/wa.me)
grep -rhoE 'href=(\{`|")/[^"`}]*' app components --include=*.tsx | sed 's/href=[{"`]*//' | sort | uniq -c
```

Today that returns exactly eight distinct patterns: `/`, `/construction`, `/services/${slug}` (×4
call sites), `/service-areas/${city.slug}` (×1), and the three `/legal/*` paths. Everything else in
the chrome routes through the `NAV_LINKS` / `quickLinks` arrays.

| Gap                                | Evidence                                                                                                                                            |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`/service-areas/` is orphaned**  | Absent from `NAV_LINKS` (`lib/site.ts:64-71`) **and** from footer `quickLinks` (`Footer.tsx:8-16`) **and** from the homepage (`app/page.tsx:25-35`) |
| **10 city pages are orphaned**     | Their only inbound link is `app/service-areas/page.tsx:50` — from the hub that is itself unreachable                                                |
| Coverage line is plain text        | `Footer.tsx:105` renders `{SITE.coverageLine}` next to a `MapPin` with no anchor — the obvious link into the hub, unlinked                          |
| Service → city: **zero**           | No service page names or links a city                                                                                                               |
| City → city: **zero**              | `data/cities.ts` is `{ slug, name }` only — no adjacency field to drive a "nearby areas" module                                                     |
| Related services are array order   | `app/services/[slug]/page.tsx:52` — `services.filter(...).slice(0, 3)`                                                                              |
| Flagship is split across two URLs  | `/construction/` and `/services/construction-guidance/` both index, both ship in the sitemap, neither links to the other                            |
| Contextual in-copy links: **zero** | Every internal link is a nav item, a card, or a chip                                                                                                |

### The `slice(0, 3)` distribution

`services` order is `construction-guidance, cctv, alarm-systems, intercom, access-control,
infrastructure`. Taking the first three of "everything but me" on each of the six pages yields:

| Service                 | Inbound "שירותים נוספים" links |
| ----------------------- | ------------------------------ |
| `construction-guidance` | 5                              |
| `cctv`                  | 5                              |
| `alarm-systems`         | 5                              |
| `intercom`              | 3                              |
| `access-control`        | **0**                          |
| `infrastructure`        | **0**                          |

Two of the six service pages receive no sibling link at all. Their only inbound edges are the navbar
dropdown, the footer column, and the services grid — i.e. exactly the same edges every page gets.

## 1. Reconnect the service-areas cluster

Three fixes, cheapest first. Do at least the first two.

- **Footer.** Add `{ href: "/service-areas", label: "אזורי שירות" }` to `quickLinks`
  (`Footer.tsx:8-16`), and wrap `SITE.coverageLine` at `Footer.tsx:105` in a `<Link href="/service-areas">`.
  The footer is global, so this alone drops all 11 pages to depth 1 from every page on the site.
- **Navbar.** Add the route to `NAV_LINKS` (`lib/site.ts:64-71`). The header currently holds six items
  plus the phone pill at `lg`; a seventh fits. If it doesn't, give `/service-areas` the same
  `hasDropdown` treatment `/services` gets — `Navbar.tsx:53-77` already renders a keyboard-reachable
  panel (`group-focus-within:`) that can be fed `cities` instead of `services`.
- **Homepage.** Nothing on `/` mentions geography. A short coverage strip between `HowItWorks` and
  `Testimonials` linking the ten cities makes the hub depth 1 from the highest-authority page.

## 2. Relevance-based related services

Replace the `slice(0, 3)` at `app/services/[slug]/page.tsx:52` with an explicit adjacency map so
`access-control` and `infrastructure` stop being invisible to their siblings:

```ts
// data/services.ts — beside the catalog, typed against the slug union
const relatedServices: Record<string, readonly string[]> = {
  "construction-guidance": ["infrastructure", "cctv", "access-control"],
  cctv: ["alarm-systems", "infrastructure", "construction-guidance"],
  "alarm-systems": ["cctv", "access-control", "construction-guidance"],
  intercom: ["access-control", "infrastructure", "cctv"],
  "access-control": ["intercom", "alarm-systems", "construction-guidance"],
  infrastructure: ["construction-guidance", "cctv", "intercom"],
};
```

Every slug then appears in exactly three lists — flat distribution, and the pairings are real
(intercom↔access-control share the building-entrance job; infrastructure↔construction-guidance share
the pre-concrete planning job).

While you're in that block: `app/services/[slug]/page.tsx:148` uses a raw `<a href={...}>`, not
`next/link`. It emits `/services/cctv` with **no trailing slash**, so with `trailingSlash: true`
(`next.config.mjs:10`) every click costs a redirect hop and a full document load. Switch it to `<Link>`.

## 3. Service ↔ city cross-links

The largest missing edge class, and the one that makes the city pages worth having.

- On each **service** page, add 4–6 city links with anchors like `התקנת מצלמות אבטחה בהרצליה` →
  `/service-areas/herzliya/`.
- On each **city** page, the six global service cards already render via `ServicesGrid`
  (`app/service-areas/[city]/page.tsx:74`). Add 2–3 **nearby cities** driven by a new
  `nearby?: readonly CitySlug[]` field on `data/cities.ts`, chosen geographically — רמת גן↔גבעתיים,
  רעננה↔כפר סבא, הרצליה↔רעננה, חולון↔ראשון לציון. Not by array index.

## 4. Contextual in-copy links

Zero exist. The clearest opening is already written: `app/service-areas/[city]/page.tsx:63-65` names
all four service categories in prose —

> "…מתקינה מערכות מצלמות אבטחה, אזעקה ומיגון, אינטרקום ובקרת כניסה לבתים, לעסקים ולפרויקטי בנייה באזור."

— and links none of them. Wrap each phrase in a `<Link>` to its service route. Same for
`FlagshipSpotlight.tsx:26-30` and the `/construction` body copy.

Anchor rules:

- ✅ `<Link href="/services/alarm-systems/">מערכות אזעקה ומיגון לבית ולעסק</Link>`
- ✅ `<Link href="/service-areas/petah-tikva/">מצלמות אבטחה בפתח תקווה</Link>`
- ❌ "לחצו כאן", "למידע נוסף", "לפרטים נוספים" as the _only_ anchor text, a bare URL.

`ServiceCard.tsx:31` shows "לפרטים נוספים", but the whole card is the `<Link>` and the `<h3>` service
title sits inside it — the accessible name and the crawlable anchor text both include the title. That
one is fine; don't "fix" it.

## 5. The flagship's two URLs

`app/construction/page.tsx:47` calls `getServiceBySlug("construction-guidance")`, so `/construction/`
and `/services/construction-guidance/` describe the same service from the same data. Both are in the
sitemap (`app/sitemap.ts:19`, and the generated `serviceRoutes`). Both are indexable. They compete for
the same query set and split the inbound equity.

Pick one deliberately and act on it:

- **Keep both** — then `/services/construction-guidance/` must link up to `/construction/` as the
  canonical deep-dive, and `/construction/` must link down to the service page's FAQ block. Set
  `alternates.canonical` on the thinner of the two via `buildMetadata` in `lib/seo.ts`.
- **Collapse** — drop `/construction/` from `staticPaths`, keep the route as a redirect… except
  static export forbids `redirects()`. On Cloudflare Pages that means a `public/_redirects` entry, not
  Next config. Verify it ships in `./out` before assuming it works.

Do not leave it as-is. Two indexable URLs for the flagship service is the most expensive linking
defect on the site after the orphaned cluster.

## 6. Breadcrumbs — already correct, keep it that way

`components/sections/Breadcrumbs.tsx:11-12` renders `<nav aria-label="פירורי לחם">` with an `<ol>`,
and every page feeds the **same array** to both `PageHeader` and `breadcrumbJsonLd`
(`lib/structured-data.ts:38`) — see `app/services/[slug]/page.tsx:46-50` + `:169` and
`app/service-areas/[city]/page.tsx:41-45` + `:80`. Markup and graph cannot drift. Preserve that pattern
in any new route.

One exception to tidy: `app/services/page.tsx` writes the crumbs literal twice — once at `:22-25` for
`PageHeader` and again at `:33-36` for the JSON-LD. Hoist it to a `const` like every other page does.

## Zero-orphan check

`trailingSlash: true` means every route is a directory with an `index.html`, so the check is a set
difference over the built output. Build first — `./out` is gitignored and may not exist.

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

Anything printed has no inbound internal link. Run it **today** and it prints `/service-areas/` and all
ten city paths. Target: empty (`/404/` aside).

## Checklist

- [ ] `/service-areas/` appears in the footer **and** the navbar; the ten cities are ≤ 2 hops from `/`.
- [ ] `SITE.coverageLine` in the footer is a link, not a label.
- [ ] Related services come from an adjacency map — every slug appears in exactly three lists.
- [ ] `app/services/[slug]/page.tsx` uses `<Link>`, not `<a>`, for the sibling chips.
- [ ] Every service page links 4+ cities; every city page links 2+ nearby cities.
- [ ] `/construction/` and `/services/construction-guidance/` have a declared relationship (cross-link + canonical, or one is gone).
- [ ] At least two contextual in-copy links per content page, with descriptive Hebrew anchors.
- [ ] New routes were added to `app/sitemap.ts` `staticPaths` in the same commit.
- [ ] The orphan check returns nothing.
- [ ] `npm run preflight` passes — the RTL guard bans `left-`/`right-`, which a hand-rolled dropdown or "nearby" panel will trip.

## Gotchas

- **All internal hrefs need the trailing slash.** `next/link` adds it under `trailingSlash: true`; a
  raw `<a href="/services/cctv">` does not, and eats a redirect.
- **`app/sitemap.ts:18` `staticPaths` is hand-maintained.** Services and cities are generated from
  `data/*`, but a new static route builds, renders, and is silently absent from the sitemap. Adding a
  link is not the same as adding the route to the sitemap; do both.
- **Static export forbids `redirects()` and `rewrites()`** (`next.config.mjs:9`). Anything that looks
  like a redirect has to be a `public/_redirects` file served by the Cloudflare Pages edge.
- **Adding links to a thin page does not fix the thin page.** The city pages are two paragraphs of
  templated copy (`app/service-areas/[city]/page.tsx:62-70`) with the city name interpolated. Depth
  first (`/new-city`), then the mesh — otherwise you are just routing crawl budget into duplicates.
- The navbar's `isActive` check (`Navbar.tsx:29-30`) uses `pathname.startsWith(href)`, so a new
  top-level route that shares a prefix with an existing one will light up two nav items at once.
