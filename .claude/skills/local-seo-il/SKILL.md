---
name: local-seo-il
description: Israeli local-SEO doctrine for וויז'ן סקיוריטי — an addressless LocalBusiness node, the 6-service × 10-city matrix and its expansion cap, the ב+city grammar rule and the coverage-line interpolation bug, the doorway test that all ten city pages currently fail, empty sameAs, and the orphaned /service-areas cluster. Use when adding or auditing city pages, service areas, NAP or areaServed. Triggers: "local SEO", "NAP", "city page", "אזורי שירות", "Google עסק שלי", "doorway pages", "areaServed", "add a city", "עיר חדשה", "why isn't the map pack showing".
---

# Local SEO — Israel

Vision Security has **no street address in the manifest** and **ten city pages**. Almost everything
below follows from that asymmetry: the entity is thin where Google most wants substance, and the
pages are numerous where Google most punishes thinness.

## 1. What the LocalBusiness node actually emits

One node, sitewide, from `app/layout.tsx:93` → `lib/structured-data.ts:15-21` → the shared builder at
`node_modules/@ishub/site-kit/src/seo/index.ts:78-115`. That builder `prune()`s (`:19-27`) every
`null`, `""` and `[]`, so absent manifest fields **vanish silently** — no error, no warning.

| Field                                                                  | Ships?    | Source                                                                |
| ---------------------------------------------------------------------- | --------- | --------------------------------------------------------------------- |
| `@type` `SecuritySystemInstaller`                                      | ✅        | `site.config.json:30`                                                 |
| `@id` `https://visionsecurity.co.il/#business`                         | ✅        | builder `:98`                                                         |
| `name` `Vision Security` / `alternateName` `וויז'ן סקיוריטי`           | ✅        | `lib/structured-data.ts:17-18`                                        |
| `telephone` `+972556601006`, `email`, `foundingDate` `2014`            | ✅        | `site.config.json:14-17,10`                                           |
| `priceRange` `₪₪`, `openingHoursSpecification` (Su–Th 08–18, Fr 08–13) | ✅        | `site.config.json:31,33-52`                                           |
| `areaServed` — 4 `AdministrativeArea` nodes                            | ✅        | `lib/site.ts:32`                                                      |
| `knowsLanguage` `he`                                                   | ✅        | builder `:112`                                                        |
| **`address`**                                                          | ❌ pruned | no `schema.address` key in `site.config.json:29-54`                   |
| **`sameAs`**                                                           | ❌ pruned | `site.config.json:53` is `[]`                                         |
| **`description`**                                                      | ❌ pruned | `tagline` and `shortPitch` are both `null` (`site.config.json:11-12`) |
| **`image` / `logo`**                                                   | ❌ pruned | `lib/structured-data.ts:16-20` passes neither                         |
| **`geo` / `hasMap`**                                                   | ❌        | the builder has no such field at all                                  |

So the published entity is a name, a phone, hours and a price band. That is the floor, not a profile.

**Where to fix:** never `site.config.json` — it is a synced artifact (`site.config.json:2`). Edit
`Israeli services sites/roster/sites/visionsecurity.json` and re-sync. Address and coordinates are a
`docs/business-facts.md` blocker: escalate, do not invent a street.

## 2. Addressless is a real constraint, not a formatting gap

A service-area business that works out of vehicles legitimately may have no public address — but the
consequences are concrete and should be stated to the owner rather than papered over:

- No `PostalAddress` and no `GeoCoordinates` means no proximity anchor. Map-pack ranking for
  "מצלמות אבטחה ברמת גן" is driven by the Business Profile's pin, not by the page.
- Google Business Profile supports a hidden-address **service-area** listing. That listing is the top
  lever available here, and it is the owner's action, not a code change.
- Until it exists, city pages compete on relevance and links only — which makes §5 (doorway risk) the
  binding constraint, because thin pages have nothing else carrying them.

## 3. areaServed says two different things

Two builders read two different sources, so the same site publishes two shapes:

- **LocalBusiness** — `lib/structured-data.ts:19` passes `[...SITE.serviceAreas]` (`lib/site.ts:32`),
  which the builder maps to an **array of four** `AdministrativeArea` nodes: `מרכז הארץ`, `גוש דן`,
  `השרון`, **`שירות ארצי בתיאום`**. The fourth is a service _policy_, not a place. An
  `AdministrativeArea` named "שירות ארצי בתיאום" is not resolvable to anything.
- **Service** — the builder at `seo/index.ts:130-132` ignores that array and uses the manifest
  _string_ `site.config.json:32`, producing **one** `AdministrativeArea` whose name is the entire
  sentence `"מרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום"`.

Neither shape contains a single one of the ten cities in `data/cities.ts`. The city pages and the
schema graph do not reference each other in any direction.

Fix order: make the four-entry list contain only place names (drop the nationwide clause into
`description` or page copy), then decide whether `areaServed` should enumerate the ten cities.

## 4. Hebrew ב+city — works today by luck

The templates interpolate a bare `ב${city.name}` in eight places
(`app/service-areas/[city]/page.tsx:29,30,44,50,51,63,68,75`). All ten current entries happen to take
a plain ב:

| slug            | name        | prefixed     |
| --------------- | ----------- | ------------ |
| `tel-aviv`      | תל אביב     | בתל אביב     |
| `ramat-gan`     | רמת גן      | ברמת גן      |
| `givatayim`     | גבעתיים     | בגבעתיים     |
| `herzliya`      | הרצליה      | בהרצליה      |
| `raanana`       | רעננה       | ברעננה       |
| `kfar-saba`     | כפר סבא     | בכפר סבא     |
| `petah-tikva`   | פתח תקווה   | בפתח תקווה   |
| `rishon-lezion` | ראשון לציון | בראשון לציון |
| `holon`         | חולון       | בחולון       |
| `netanya`       | נתניה       | בנתניה       |

That is a property of this list, not of the code. The first region or definite-article entry breaks it
— השרון → _"בהשרון"_, correct is `בשרון` / `באזור השרון`. `City` is `{ slug; name }` only
(`lib/types.ts:31-34`). **Before adding any non-city entry, add `prefixed: string` to `City` and switch
every template to `{city.prefixed}`.** No template should guess a preposition.

### The grammar bug that is live right now

`SITE.coverageLine` (`lib/site.ts:33`) is a full sentence ending in a clause, and two templates prefix
it with ב:

- `app/service-areas/[city]/page.tsx:69` → _"שירות זמין במרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום."_
- `app/service-areas/page.tsx:31` → _"אנחנו נותנים שירות במרכז הארץ, … ושירות ארצי בתיאום."_

The ב distributes over the first item and then collides with the trailing clause — "שירות זמין
ב…ושירות ארצי בתיאום" is not a sentence. Either add a bare `SITE.coverageAreas` list for
interpolation, or drop the ב and rewrite the sentence. This renders on all eleven service-area URLs.

## 5. The doorway test — all ten currently fail

> Replace the city name with a different city name. Is the page still correct and publishable? If yes,
> it is a doorway page.

Measured on `app/service-areas/[city]/page.tsx`: **64 words** of body prose across two paragraphs
(`:62-71`), plus a 17-word subtitle (`:51`), with the city name interpolated 8 times. Everything else
on the page is shared chrome — `PageHeader`, the same `ServicesGrid` (`:74-77`), the same
`LeadCaptureSection`. Swap תל אביב for חולון and every sentence remains true. Ten near-identical URLs
is exactly the pattern Google's spam policy names, and the penalty lands on the domain.

To pass, a city page needs **three or more** things true only of that city. What this business can
honestly say:

- **Building stock.** Givatayim/Ramat Gan walk-ups with שיכון-era wiring versus Tel Aviv towers with
  ready ducting versus Rishon/Netanya new-build — this directly changes the wired-vs-wireless
  recommendation at `data/services.ts:98-101`.
- **A real local job.** A ועד בית intercom retrofit, a construction site accompanied from שלד to
  מסירה — the flagship service is the strongest local proof this site has.
- **Who buys there.** Herzliya/Ra'anana private homes, Petah Tikva/Holon industrial and warehouses,
  Kfar Saba ועדי בית. `data/services.ts` already carries an `audience` per service — use it per city.
- **Response reality** for that distance, stated honestly against the hours at `lib/site.ts:36-39`.
- **A city-specific FAQ** — one question a resident of that city actually asks.

**If none of those can be said truthfully about a city, that city does not warrant a page.**
`data/cities.ts:4-7` still carries `TODO(confirm)` on the whole list; shrinking it is a legitimate
outcome.

## 6. The expansion cap

6 services × 10 cities = **60** possible cells. **Do not build them.** Order of operations:

1. All ten existing city pages pass §5.
2. Each carries its own FAQ and its own `Service` node (§7).
3. Only then consider a service × city tier, and only where local demand is real — `cctv` and
   `alarm-systems`, not `infrastructure`.

Scaling a doorway pattern multiplies risk, not reach.

## 7. City pages emit almost no schema

`app/service-areas/[city]/page.tsx:80` renders **only** `breadcrumbJsonLd`. No `Service` node, no
per-city `areaServed`, no `FAQPage` (the page has no FAQ to mark up). Compare
`app/services/[slug]/page.tsx:168-170`, which emits three nodes. A city page that adds a
`Service` + `areaServed: { "@type": "City", name }` is both richer and a genuine reason for the page
to exist — but only add it once §5 is satisfied, because marking up a doorway page does not rescue it.

## 8. Internal equity — the cluster is orphaned

`/service-areas/` appears in **no sitewide navigation**:

- `NAV_LINKS` (`lib/site.ts:64-71`) — בית, שירותים, ליווי בבנייה, אודות, פרויקטים, צור קשר. Absent.
- Footer `quickLinks` (`components/layout/Footer.tsx:8-16`) — includes `/faq` and `/reviews`. Absent.
- The footer's coverage column (`Footer.tsx:103-106`) prints `SITE.coverageLine` as **plain text**,
  not a link to the hub.

A repo-wide grep for `service-areas` returns hits in only `app/service-areas/**` and `app/sitemap.ts`.
The eleven URLs are reachable from the XML sitemap and from each other — nothing else. Linking the
footer coverage line to `/service-areas/` is a one-line fix and the highest-leverage internal-linking
change on the site.

## 9. Google עסק שלי and sameAs

`schema.sameAs` is `[]` (`site.config.json:53`) and therefore pruned entirely. `SITE.social`
(`lib/site.ts:42-47`) holds two empty strings — `facebook`, `instagram`, rendered nowhere — and a
`googleReviews` value that is a **Google search-results URL**, not a Business Profile or Maps place
URL. It is used exactly once, at `components/sections/Testimonials.tsx:41`.

A search URL is not an entity anchor. Once the GBP exists, its place URL goes in the **roster**
`schema.sameAs`, syncs into `site.config.json`, and `SITE.social` should read from
`manifest.schema.sameAs` rather than holding its own literals.

## 10. Canonicals disagree with the sitemap

`next.config.mjs` sets `trailingSlash: true` and `app/sitemap.ts:11-13` deliberately emits
`…/service-areas/tel-aviv/`. But `lib/seo.ts:22` builds `canonical` as `${SITE.url}${path}` with **no
trailing slash**, and every caller passes a slashless path
(`app/service-areas/[city]/page.tsx:31`, `app/services/[slug]/page.tsx:36`). The Service node adds its
own slash (`seo/index.ts:128`). Three sources, two spellings of every URL. Fix in `lib/seo.ts` once —
it is the single choke point.

## 11. Adding a city

Use `/new-city`. The route (`generateStaticParams`, `[city]/page.tsx:19-21`) and the sitemap
(`app/sitemap.ts:43-46`) both derive from `data/cities.ts`, so a new entry is picked up automatically
— unlike `staticPaths` (`app/sitemap.ts:18-31`), which is hand-maintained and drifts. Then run
`npm run preflight && npm run lint && npm run typecheck`.

## Checklist

- [ ] Address/geo either supplied via the roster manifest, or recorded as a known gap — never invented.
- [ ] `areaServed` contains place names only; "שירות ארצי בתיאום" moved out of the area list.
- [ ] No template interpolates a bare `ב${…}` over `SITE.coverageLine`.
- [ ] `City` gains `prefixed` before any region or definite-article entry is added.
- [ ] Every city page carries ≥3 city-true facts (§5) before it stays published.
- [ ] City pages emit `Service` + a city-scoped `areaServed`, not breadcrumbs alone.
- [ ] `/service-areas/` linked from the footer coverage line.
- [ ] `sameAs` populated from the GBP place URL, or an open row exists in `docs/business-facts.md`.
- [ ] Canonicals and sitemap URLs agree on the trailing slash.

## Gotchas

- **Never** emit a `LocalBusiness` node per city. One `@id`, one node, sitewide.
- Never edit `site.config.json` directly — it is overwritten by the roster sync.
- The city slugs are **English** (`tel-aviv`, `kfar-saba`). Never rename one without a
  `public/_redirects` 301; static export cannot do `redirects()` in `next.config.mjs`.
- Never invent a review, a rating, a neighbourhood or a coverage claim to fill a checkbox here.
- `npm run preflight` is an RTL guard, not an SEO check — it will happily pass a doorway page.
