---
name: local-seo-il
description: Israeli local-SEO doctrine for וויז'ן סקיוריטי — an addressless LocalBusiness node (HomeAndConstructionBusiness, areaServed of three regions + Country ישראל), the 6-service × 10-city matrix and its expansion cap, the ב+city grammar rule and the typed ב-forms for regions (IN_AREA, IN_CORE_AREAS) that replaced the ב+coverageLine bug, the doorway test the ten city pages pass (scripts/doorway-check.mjs) while their business-side facts stay unconfirmed, city-page schema, empty sameAs and Google עסק שלי. Use when adding or auditing city pages, service areas, NAP or areaServed. Triggers: "local SEO", "NAP", "city page", "אזורי שירות", "Google עסק שלי", "doorway pages", "areaServed", "add a city", "עיר חדשה", "why isn't the map pack showing".
---

# Local SEO — Israel

Vision Security has **no street address in the manifest** and **ten city pages**. Almost everything
below follows from that asymmetry: the entity is thin where Google most wants substance, and the
pages are numerous where Google most punishes thinness.

## 1. What the LocalBusiness node actually emits

One node, sitewide: `app/layout.tsx` → `localBusinessJsonLd()` in `lib/structured-data.ts` → the shared
builder at `node_modules/@ishub/site-kit/src/seo/index.ts:78-115`. That builder `prune()`s (`:19-27`)
every `null`, `""` and `[]`, so absent manifest fields **vanish silently** — no error, no warning.

| Field                                                                  | Ships?                | Source                                                                                                 |
| ---------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------ |
| `@type` `HomeAndConstructionBusiness`                                  | ✅ (since 2026-11-14) | `schema.type` in the roster → `site.config.json`; was `SecuritySystemInstaller`, not a schema.org type |
| `@id` `https://visionsecurity.co.il/#business`                         | ✅                    | builder `:98`                                                                                          |
| `name` `Vision Security` / `alternateName` `וויז'ן סקיוריטי`           | ✅                    | `localBusinessJsonLd()` — the English brand for entity matching; the site is Hebrew                    |
| `telephone` `+972556601006`, `email`, `foundingDate` `2014`            | ✅                    | `site.config.json` `contact`, `foundedYear`                                                            |
| `priceRange` `₪₪`, `openingHoursSpecification` (Su–Th 08–18, Fr 08–13) | ✅                    | `site.config.json` `schema`                                                                            |
| `areaServed` — 3 `AdministrativeArea` + `Country` ישראל                | ✅ (since 2026-11-14) | `areaServedJsonLd()` in `lib/structured-data.ts`, from `SITE.coreAreas` (§3)                           |
| `knowsLanguage` `he`                                                   | ✅                    | builder `:112`                                                                                         |
| `description`                                                          | ✅ (since 2026-08-17) | built in `lib/structured-data.ts` from `lib/site.ts`; `tagline` and `shortPitch` stay `null`           |
| `image`                                                                | ✅ (since 2026-08-17) | the manifest's OG share card                                                                           |
| `logo`                                                                 | ✅ (since 2026-11-14) | `/brand/logo-on-light.png`, a plain URL (never `/images/`, never an `ImageObject`)                     |
| `contactPoint` — «שירות חירום 24/7», `emergency`, all days 00:00–23:59 | ✅ (since 2026-11-14) | `EMERGENCY_LINE`; no response time, because none is confirmed                                          |
| **`address`**                                                          | ❌ pruned             | no `schema.address` key in `site.config.json`                                                          |
| **`sameAs`**                                                           | ❌ pruned             | `schema.sameAs` is `[]`                                                                                |
| **`geo` / `hasMap`**                                                   | ❌                    | the builder has no such field at all                                                                   |

So the published entity is a name, a phone, hours, a price band, a description, a logo and the
emergency line — with no place and no external profile behind it. That is the floor, not a profile.

**Where to fix:** never `site.config.json` — it is a synced artifact (its `_comment` says so). Edit
`Israeli services sites/roster/sites/visionsecurity.json` and re-sync. Address and coordinates are a
`docs/business-facts.md` blocker: escalate, do not invent a street.

## 2. Addressless is a real constraint, not a formatting gap

A service-area business that works out of vehicles legitimately may have no public address — but the
consequences are concrete and should be stated to the owner rather than papered over:

- No `PostalAddress` and no `GeoCoordinates` means no proximity anchor. Map-pack ranking for
  "מצלמות אבטחה ברמת גן" is driven by the Business Profile's pin, not by the page.
- Google Business Profile supports a hidden-address **service-area** listing. That listing is the top
  lever available here, and it is the owner's action, not a code change.
- Now that the type is a valid LocalBusiness subtype, Google's Rich Results Test reports the missing
  `address` (required for LocalBusiness rich results). That is expected until business-facts §A1 is
  answered — never fill it in to silence the report.
- Until the profile exists, city pages compete on relevance and links only — which makes §5 (doorway
  risk) the binding constraint, because thin pages have nothing else carrying them.

## 3. areaServed — one list since 2026-11-14

`areaServedJsonLd()` in `lib/structured-data.ts` feeds **the business node and every `Service` node**
(the five service pages, `/construction/` and the six solutions), so they never disagree:

- the three core regions, `SITE.coreAreas` — `מרכז הארץ`, `גוש דן`, `השרון` — as `AdministrativeArea`
  nodes, and
- `{ "@type": "Country", "name": "ישראל" }`, standing for «שירות ארצי בתיאום» — the country the service
  reaches by arrangement (business-facts §F, §K).

The nationwide line is a service _policy_, not a place, so it is **never** an area name. Until
2026-11-14 the business and Service nodes carried it as a fourth `AdministrativeArea` named «שירות
ארצי בתיאום», which resolves to nothing; before 2026-08-17 the Service nodes instead carried one
`AdministrativeArea` whose name was the whole coverage sentence. «בתיאום» now lives in the business
description («אזורי שירות: ${SITE.coverageLine}»). Never build `areaServed` from `SITE.serviceAreas` —
that list ends with the nationwide line.

Still true: `areaServed` names none of the ten cities in `data/cities.ts`. The graph reaches the city
pages only through the `/service-areas/` `CollectionPage` list and each page's own `BreadcrumbList`.
Whether `areaServed` should enumerate the cities is an open decision (§7).

## 4. Hebrew ב+city — works today by luck

The templates put a bare ב in front of a city name in eight places —
`app/service-areas/[city]/page.tsx:34, 35, 61, 62, 78, 92, 118` and `app/solutions/[slug]/page.tsx:218`.
All ten current entries happen to take a plain ב:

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
— השרון → _"בהשרון"_, correct is `בשרון` / `באזור השרון`. `City` (`lib/types.ts`) has no `prefixed`
field. **Before adding any non-city entry, add `prefixed: string` to `City` and switch every template
to `{city.prefixed}`.** No template should guess a preposition.

**Regions are not guessed any more.** Their ב-forms are typed in `IN_AREA` (`lib/site.ts`), a total
`Record` over the core areas — «במרכז הארץ», «בגוש דן», «בשרון» — so a new core area does not compile
until its ב-form is written, and `IN_CORE_AREAS` («במרכז הארץ, בגוש דן ובשרון») is built from it.
`/service-areas/` renders its region list and region headings through `IN_AREA`, and answer copy that
says where a service is given uses `IN_CORE_AREAS` (fixed 2026-11-14 — the hub rendered «בהשרון»
until then). Never strip a leading ה by rule: it breaks a name whose ה is a root letter («בהוד
השרון»).

### The coverage-line bug — fixed 2026-11-14

`SITE.coverageLine` (`lib/site.ts`) is a list that ends in a way of working — «מרכז הארץ, גוש דן, השרון
ושירות ארצי בתיאום». A ב in front distributes over the first item and then collides with the trailing
clause: «…ושירות ארצי בתיאום» is "in nationwide service", not a sentence. It was live in two places
after the city template dropped it on 2026-08-17:

- the homepage band, `components/sections/ServiceAreas.tsx` → now «מתקינים ומלווים לקוחות
  {IN_CORE_AREAS}, ומחוצה להם — {NATIONWIDE_LINE}.»
- the `/service-areas/` subtitle, `app/service-areas/page.tsx` → now «אנחנו נותנים שירות
  {IN_CORE_AREAS}, ומחוצה להם — בתיאום מראש.»

The rule stays: **never put ב in front of `SITE.coverageLine`, `CORE_AREAS_LINE` or `NATIONWIDE_LINE`**.
`coverageLine` renders bare (the footer, the contact block, the «אזור שירות» row and the city block on
the service pages, the JSON-LD description); places that take a ב come from `IN_AREA` /
`IN_CORE_AREAS`.

## 5. The doorway test — the ten pass mechanically, the business facts stay open

> Replace the city name with a different city name. Is the page still correct and publishable? If yes,
> it is a doorway page.

**Passing since 2026-08-30.** `node scripts/doorway-check.mjs` (after a build; it is run by hand — not
in `postbuild` or CI) removes every city name from every city page and compares what is left pairwise.
2026-11-14: 684–712 words per page after name removal, no pair over 85% vocabulary overlap. The pages
were rebuilt on local substance on 2026-08-17 (`intro`, `buildingStock`, `localNote`, city FAQs,
`nearby`); before that, the template had 64 words of shared body prose with the name interpolated, and
swapping תל אביב for חולון left every sentence true.

The mechanical pass covers the copy, not the business. `docs/business-facts.md` §F still holds open
whether all ten cities get the same service and whether there is a callout fee outside the core areas —
no city page may imply either.

To pass, a city page needs **three or more** things true only of that city. What this business can
honestly say:

- **Building stock.** Givatayim/Ramat Gan walk-ups with שיכון-era wiring versus Tel Aviv towers with
  ready ducting versus Rishon/Netanya new-build — this directly changes the wired-vs-wireless
  recommendation.
- **A real local job.** A ועד בית intercom retrofit, a construction site accompanied from שלד to
  מסירה — the flagship service is the strongest local proof this site could have. None is confirmed
  today: it needs the owner's confirmation and the customer's permission, and until then
  `data/cities.ts` allows no "we installed at X" reference.
- **Who buys there.** Herzliya/Ra'anana private homes, Petah Tikva/Holon industrial and warehouses,
  Kfar Saba ועדי בית. `data/services.ts` already carries an `audience` per service — use it per city.
- **Scheduling reality** for that city — parking, work windows, ועד approvals — never a response or
  lead time: none is confirmed (business-facts §E).
- **A city-specific FAQ** — one question a resident of that city actually asks.

**If none of those can be said truthfully about a city, that city does not warrant a page** —
shrinking the list is a legitimate outcome.

## 6. The expansion cap

6 services × 10 cities = **60** possible cells. **Do not build them.** Order of operations:

1. All ten existing city pages pass §5 — ✅ mechanically since 2026-08-30 (the §F business facts stay
   open).
2. Each carries its own FAQ — ✅ since 2026-08-17 — and its own city-scoped `Service` node (§7) — not
   built yet.
3. Only then consider a service × city tier, and only where local demand is real — `cctv` and
   `alarm-systems`, not `infrastructure`.

Scaling a doorway pattern multiplies risk, not reach.

## 7. City-page schema — BreadcrumbList + FAQPage since 2026-08-17

`app/service-areas/[city]/page.tsx` emits `breadcrumbJsonLd` and `faqPageJsonLd(city.faqs)` — the
FAQs are visible on the page through `FaqAccordion`. Compare `app/services/[slug]/page.tsx`, which
emits `Service` + `BreadcrumbList` + `FAQPage`. What a city page still lacks is the next step
`docs/schema-graph.md` §6 names: a `Service` with `areaServed: { "@type": "City", name }`. Add it only
on a page that passes §5, because marking up a doorway page does not rescue it — and never a
`LocalBusiness` node per city.

## 8. Internal equity — ✅ the cluster has been linked since 2026-08-17

- `/service-areas` is in `NAV_LINKS` (`lib/site.ts`) and the footer's quick links
  (`components/layout/Footer.tsx`).
- The homepage band (`components/sections/ServiceAreas.tsx`) links the hub and all ten cities.
- Every service page and `/construction/` link all ten («איפה אנחנו מתקינים»); solution pages link the
  cities where that buyer is most common.
- Every city page links all nine siblings — its `nearby` neighbours, then every other city (since
  2026-11-14).

`scripts/link-graph-check.mjs` (in `postbuild` and CI) fails the build on an orphan, or on a city page
with fewer than 4 content sources or 2 sibling links — 2026-11-14: fewest 19 sources, 9 siblings. The
footer's coverage column still prints `SITE.coverageLine` as plain text; linking it is optional now.

## 9. Google עסק שלי and sameAs

`schema.sameAs` is `[]` in `site.config.json` and therefore pruned entirely. `SITE.social`
(`lib/site.ts`) holds two empty strings — `facebook`, `instagram`, rendered nowhere — and a
`googleReviews` value that is a **Google search-results URL**, not a Business Profile or Maps place
URL. It is used exactly once, in `components/sections/Testimonials.tsx`.

A search URL is not an entity anchor. Once the GBP exists, its place URL goes in the **roster**
`schema.sameAs`, syncs into `site.config.json`, and `SITE.social` should read from
`manifest.schema.sameAs` rather than holding its own literals.

## 10. Canonicals and the sitemap agree on the trailing slash

`next.config.mjs` sets `trailingSlash: true`, and `app/sitemap.ts`'s `url()` helper emits
`…/service-areas/tel-aviv/`. `lib/seo.ts` builds the canonical as `${SITE.url}${path}` from a slashless
`path`, and Next adds the slash in the emitted `<link rel="canonical">` — so the canonical, the sitemap
`<loc>`, the `Service` node's `url` and, since 2026-11-14, every `BreadcrumbList` item
(`breadcrumbJsonLd` adds the slash) spell each URL the same way. Keep passing `path` without a trailing
slash. A drift fails the build: `scripts/link-graph-check.mjs` treats a page whose canonical is not its
own slashed URL as non-canonical, and CI checks sitemap parity.

## 11. Adding a city

Use `/new-city`. The route (`generateStaticParams` in `app/service-areas/[city]/page.tsx`), the sitemap
(`cityRoutes` in `app/sitemap.ts`) and every sibling row derive from `data/cities.ts`, so a new entry
is picked up automatically — unlike `staticPaths`, which is hand-maintained. A new city also needs two
page images of its own before the images gate passes (CLAUDE.md §15). Then run the full gate
(`npm run gate`) and `node scripts/doorway-check.mjs`.

## Checklist

- [ ] Address/geo either supplied via the roster manifest, or recorded as a known gap — never invented.
- [ ] `areaServed` contains place names only — `areaServedJsonLd()`: the three core regions + Country ישראל; «שירות ארצי בתיאום» never an area (✅ since 2026-11-14).
- [ ] No template puts ב in front of `SITE.coverageLine`, `CORE_AREAS_LINE` or `NATIONWIDE_LINE`; places take `IN_AREA` / `IN_CORE_AREAS` (✅ since 2026-11-14).
- [ ] `City` gains `prefixed` before any region or definite-article entry is added.
- [ ] Every city page carries ≥3 city-true facts (§5) before it stays published, and `node scripts/doorway-check.mjs` passes.
- [ ] City pages emit `Service` + a city-scoped `areaServed`, not breadcrumbs and FAQs alone (schema-graph §6 — not built yet).
- [ ] `/service-areas/` and every city page stay linked from chrome and content; `npm run links:check` passes.
- [ ] `sameAs` populated from the GBP place URL, or an open row exists in `docs/business-facts.md`.
- [ ] Canonicals and sitemap URLs agree on the trailing slash.

## Gotchas

- **Never** emit a `LocalBusiness` node per city. One `@id`, one node, sitewide.
- Never edit `site.config.json` directly — it is overwritten by the roster sync.
- The city slugs are **English** (`tel-aviv`, `kfar-saba`). Never rename one without a
  `public/_redirects` 301; static export cannot do `redirects()` in `next.config.mjs`.
- Never invent a review, a rating, a neighbourhood or a coverage claim to fill a checkbox here.
- `npm run preflight` is an RTL guard, not an SEO check — it will happily pass a doorway page.
