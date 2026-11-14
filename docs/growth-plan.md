# Growth plan — visionsecurity.co.il

A sequenced plan to improve rankings, keyword coverage, AI citability, trust, engagement,
conversion, navigation, performance and security.

[optimization-backlog.md](optimization-backlog.md) is the **defect** register — what is broken.
This file is the **growth** plan — what to build, in what order, and why. They share numbering
where they overlap.

Baseline measured 2026-08-16 from a clean build: 28 content routes, 6 services, 10 cities,
`out/` ≈ 5.2 MB. Written 2026-08-17.

> **Status 2026-11-14.** Phases 1 and 2 shipped between 2026-08-17 and 2026-08-30; Phase 3's
> pricing, solutions and guides surfaces shipped on 2026-08-30 (ten guides since 2026-11-13). The
> site now has 47 content routes (49 emitted pages, 45 sitemap URLs) and `out/` ≈ 18 MB with the
> page images. What is still open is mostly owner input (§10). The text below is the 2026-08-17
> plan, left as written; each section carries a dated status line or mark.

---

## 0. The strategic read

Three facts about this site determine everything below.

**1. The site has a genuinely differentiated product and markets it like a commodity.**
**ליווי פרויקטים ואבטחה בבנייה** — a project manager who joins at planning stage, specs the
low-voltage infrastructure before the walls close, and coordinates with the קבלן through handover — is
something almost no competitor offers and almost nobody optimises for. It is B2B, high-ticket, repeat,
and referral-generating. Today it gets two of 28 routes and is written in the same register as the
camera pages.

Meanwhile the consumer side competes nationally for `התקנת מצלמות אבטחה` — one of the most contested
terms in the Israeli trades market — with ten near-identical city pages.

**The plan therefore runs two funnels with different content, different language and different
success metrics**, rather than one undifferentiated push.

**2. ~39% of the site currently receives no internal link equity.** `/service-areas/` and all ten
city pages are absent from `NAV_LINKS`, from the footer's `quickLinks`, and from the homepage. Their
only inbound link is from a hub that is itself unreachable. No content or keyword work on those pages
pays back until this is fixed — it is a prerequisite, not a task.

> ✅ Fixed 2026-08-17 — the cluster is linked from the nav, the footer, the homepage and every
> service page; since 2026-11-14 `scripts/link-graph-check.mjs` fails the build on any orphan.

**3. The site has no external corroboration of any kind.** `sameAs` is empty, both social fields are
empty strings, the "reviews on Google" CTA is a search-query URL that dead-ends, there is no street
address, nobody is named, and the five testimonials are invented. For E-E-A-T and for AI citability
this is the binding constraint — and most of it is unblocked by owner decisions, not by engineering.

---

## 1. Phase 1 — Foundation (weeks 1–2)

Nothing else compounds until these are done. All are engineering tasks with no owner dependency.

> **Status: shipped 2026-08-17.** 1.1 — nav, footer, a homepage city band, a city block on every
> service page, and `nearby` neighbours on every city page. 1.2 — `RELATED_SERVICES` replaced
> `slice(0, 3)`; since 2026-11-14 every service page links all five siblings. 1.3 — `lib/validation.ts`
> is the one validator and `LeadForm` imports it: mobiles, landlines, 07x and `+972` pass, and the
> error state carries call and WhatsApp links. 1.4 — the twin canonicalises to `/construction/`;
> since 2026-11-14 nothing links to it. 1.5 — `/contact/thank-you/` (noindex). 1.6 — every
> `tel:`/`wa.me` anchor carries a `data-cta` (584 anchors, 64 labels, 2026-11-14).

### 1.1 Reconnect the service-area cluster

Add `/service-areas/` to `NAV_LINKS` (`lib/site.ts:64-71`) and to the footer's `quickLinks`
(`components/layout/Footer.tsx:8-16`). Add a city grid to the homepage and a "cities we serve" block to
each service page. Link each city page to its 3–4 nearest neighbours.

_Effect:_ eleven routes go from unreachable to 2 clicks from the homepage.

### 1.2 Fix the related-services block

`app/services/[slug]/page.tsx:52` picks siblings with `slice(0, 3)` on array order, so
`access-control` and `infrastructure` receive **zero** sibling links while the first three services get
five each. Replace with a relevance map — cameras ↔ alarms, intercom ↔ access control, infrastructure ↔
everything (it is the substrate for all of them).

### 1.3 Close the conversion leaks

- **Phone validation** (`components/forms/LeadForm.tsx:19`): `^05\d-?\d{7}$` rejects `+972` format
  and every business landline (`03-`, `09-`, `08-`). On a site whose flagship targets יזמים and
  קבלנים — who submit office numbers — this rejects the highest-value leads. Accept
  `05x`, `0x` landlines, and `+972`.
- **Failure dead-ends** (`:74`, `:101`, `:105`): all three error branches tell the visitor to call
  and render no `tel:` or `wa.me` link. Add both, at the moment of peak intent.
- **Delete or wire `lib/validation.ts`** — it is imported by nothing and holds a second, looser
  regex. Two validators, one dead, is a silent-no-op trap.

### 1.4 Resolve the `/construction/` cannibalisation

`/construction/` and `/services/construction-guidance/` target the same head term from the same data
with no canonical relationship. Decide: `/construction/` becomes the B2B landing page with its own
deeper content, and the service page canonicalises to it — or the reverse. Do not leave both competing.

### 1.5 Add a thank-you route

`/contact/תודה/` (or `/thank-you/`). Gives a conversion pageview, a place to set expectations
("נחזור אליכם תוך שעתיים בשעות הפעילות"), and a natural place to ask for a WhatsApp follow-up.
(✅ Shipped 2026-08-17 as `/contact/thank-you/`, without that sentence: no reply time is confirmed
— business-facts §E — so the page says «נחזור אליכם בהקדם בשעות הפעילות».)

### 1.6 Instrument the CTAs

Only 9 `data-cta` attributes exist against 23 `TEL_HREF`/`whatsappUrl()` call sites, and they are all
in site chrome. Every service- and city-page CTA fires nothing. Add `data-cta` following
`{surface}-{action}`, plus a form-success event. Without this, none of the work below is measurable.

**Phase 1 acceptance:** zero routes unreachable from the homepage; form accepts landlines and `+972`;
every CTA fires an event; one canonical owner for the construction term.

---

## 2. Phase 2 — Depth and trust (weeks 3–6)

> **Status: the engineering half shipped 2026-08-17 to 2026-08-30.** 2.1 — the city pages were
> rebuilt on per-city substance (2026-08-17) and pass the mechanical doorway check
> ([content-standards.md](content-standards.md) §2). 2.2 and 2.3 — the service pages were deepened
> (2026-08-23), and every service, city, guide and solution page and `/pricing/` opens with an
> answer block (34/34 on 2026-11-14). 2.5 — done (marks below). 2.4 is the owner's: the warranty and
> insurance are answered (business-facts §D, §K); GBP, the address, a named owner, `sameAs` and real
> reviews are still open, and the five invented testimonials still render (CLAUDE.md golden rule 2).

### 2.1 Rebuild the city page template

Every content page type is under its floor, but the city pages are the acute case: all ten differ only
by an interpolated name (434 vs 441 words — the 7-word delta _is_ the city name). See
[content-standards.md](content-standards.md) §2.

Extend `data/cities.ts` beyond `{ slug, name }` to carry per-city substance:

```ts
interface City {
  slug: string;
  name: string;
  region: string; // for "nearby cities"
  neighborhoods: string[]; // named areas we actually work in
  buildingStock: string; // towers with conduit vs 60s blocks needing surface trunking
  localNote: string; // travel/scheduling reality, permit norms
  faqs: ServiceFaq[]; // 2-3 questions that would read oddly elsewhere
  nearby: string[]; // slugs
}
```

**Do not fabricate any of it.** Where a city has nothing true and specific, record that in
[business-facts.md](business-facts.md) §F and **cut the page**. Four real city pages beat ten
templates — both for rankings and for the doorway-policy risk.

### 2.2 Deepen the six service pages

Target 450+ unique words each, per [content-standards.md](content-standards.md) §3. Each needs: an
answer block, concrete scope (what a typical install includes and excludes, realistic duration,
equipment class), a per-service "when you need this", a per-service FAQ of 3–5 questions, and
relevance-based internal links.

Priority order by current thinness and commercial value: `access-control`, `infrastructure`,
`intercom` (thinnest and least-linked), then `alarm-systems`, `cctv`, `construction-guidance`.

### 2.3 Answer blocks everywhere

40–60 words under a question-form H2, opening every service and city page. This is the single unit an
AI Overview, a featured snippet, or ChatGPT lifts. It is the highest-leverage AEO change available and
costs one paragraph per page.

### 2.4 The trust surface — unblock E-E-A-T

Most of this is owner input, not engineering. In descending impact:

| What                                       | Why it matters here                                                                                                                                                                                                              |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Claim and complete Google עסק שלי**      | For a service-area business this is the single biggest local lever, and the gateway to real reviews                                                                                                                              |
| **Decide the address question**            | No `PostalAddress` in schema today; a security firm with no verifiable premises is a trust problem                                                                                                                               |
| **Name the owner**                         | `/about/` says "בפיקוח אישי של בעל החברה" — an owner who is never named. A face and a name outperform any copy change                                                                                                            |
| **Licence, insurance, certifications**     | Exactly what a cautious buyer checks before letting an installer into their home. Currently zero recorded. ✅ Answered 2026-11-13: insured («מבוטחים», no carrier named); no licence or standard to name (business-facts §D, §K) |
| **Warranty terms**                         | Claimed nowhere, asked about constantly. ✅ Answered 2026-11-02: 1 year, on the installation work and the equipment; exclusions and a written document still 🔶 (§D, §E1)                                                        |
| **Replace the five invented testimonials** | Real quotes with permission, or remove. Never into JSON-LD                                                                                                                                                                       |
| **Populate `sameAs`**                      | Facebook, Instagram, the real GBP profile. Currently `[]`                                                                                                                                                                        |

Then fix `SITE.social.googleReviews` — it is a `google.com/search?q=…` query URL, so the
"see our reviews" CTA dead-ends.

### 2.5 Fix the schema gaps

- `BreadcrumbList` on the three `/legal/*` pages (absent today). ✅ Fixed 2026-08-17.
- `serviceJsonLd()` must pass the same four-node `areaServed` array the business node uses — it
  currently emits one node whose name is the entire comma-joined coverage line. ✅ Fixed 2026-08-17;
  since 2026-11-14 one helper, `areaServedJsonLd()`, gives every node the three core regions plus
  `Country` ישראל ([schema-graph.md](schema-graph.md) §3, §5).
- Add `description` and `image` to the business node. ✅ Done 2026-08-17; since 2026-11-14 the
  description also carries the coverage, the 24/7 line, the warranty and the free survey.

**Phase 2 acceptance:** every page over its word floor; every service and city page opens with an
answer block; a real GBP profile live and matching; `sameAs` populated; no invented testimonial
shipping. _Status 2026-11-14: met for the answer blocks; not met for `/about/`'s floor, GBP,
`sameAs` and the testimonials — all four wait on the owner._

---

## 3. Phase 3 — New keyword surfaces (weeks 6–12)

This is where the site goes from 28 routes to a defensible content footprint. **Only start after
Phase 2 proves the template.** Six new surfaces, ranked by expected return.

> **Status 2026-11-14.** 3.1 `/pricing/` and 3.2 the six `/solutions/` pages shipped on 2026-08-30,
> and 3.3 is live (its own status below). 3.4 brand pages, 3.5 service × city pages and 3.6 case
> studies are not built; 3.6 waits on real projects with the client's consent.

### 3.1 A cost/pricing surface — the biggest single gap

There is **no pricing page** (✅ `/pricing/` since 2026-08-30 — cost drivers, no prices until
business-facts §E), and `כמה עולה` queries are among the highest-volume, highest-intent
searches in this category. `data/faqs.ts` already answers "כמה עולה להתקין מצלמות אבטחה?" in two
sentences and then drops it.

Build `/מחירים/` (or `/pricing/`) that does not require publishing a price list: explain **what drives
cost** — number of cameras, resolution, wired vs wireless, new-build vs retrofit, recording duration,
mounting difficulty — with honest ranges once the owner confirms them
([business-facts.md](business-facts.md) §E). A page that explains cost honestly outranks pages that
dodge it, and it pre-qualifies leads.

### 3.2 Audience and property-type pages — the largest untapped surface

The site segments by **service**. Buyers search by **property type**. Each is a distinct query cluster
with distinct language:

| Page                                 | Cluster                                            |
| ------------------------------------ | -------------------------------------------------- |
| מצלמות אבטחה לבית פרטי               | consumer, highest volume                           |
| מצלמות אבטחה לעסק / לחנות            | B2B small                                          |
| מערכות אבטחה לבניין מגורים / ועד בית | committee buyer, bundles intercom + access control |
| אבטחה למשרדים                        | B2B                                                |
| אבטחה לאתר בנייה                     | feeds the flagship                                 |
| אבטחה למחסן / תעשייה                 | higher ticket                                      |

Six pages, each cross-linking to the relevant services. **ועד בית is the standout** — a committee is a
different buyer with a different decision process (multiple approvers, budget cycles, shared-space
constraints), and almost nobody writes for them properly.

### 3.3 `/guides/` — the informational and AEO engine

> **Status 2026-11-13:** all eight below are live, plus two more — «איך עובדת מערכת מצלמות אבטחה —
> הקלטה, אינטרנט וחשמל?» and «מה לבדוק לפני שבוחרים מתקין מצלמות אבטחה?» — chosen from a read of three
> competitors (internet and power outages, NVR/DVR/PoE, cyber hygiene, choosing an installer). Guides
> link into services in-copy (`lib/inline-links.tsx`); service and solution pages link back to 2–3
> guides each. Still open: a named author (§2.4).

No editorial surface exists at all. This is what earns links, answers upper-funnel queries, and gives
AI assistants something worth citing. The seeds are already in `data/faqs.ts`. Start with eight:

1. כמה עולה מערכת מצלמות אבטחה לבית — ומה משפיע על המחיר
2. מצלמות אבטחה חוטיות או אלחוטיות — מה עדיף ולמה
3. מתי לשלב תשתית אבטחה בבנייה חדשה (flagship feeder)
4. איך בוחרים מערכת אזעקה לבית פרטי
5. בקרת כניסה לבניין מגורים — המדריך לוועד הבית
6. כמה מצלמות צריך לבית פרטי ואיפה למקם אותן
7. מה זה מתח נמוך ולמה זה קובע את איכות המערכת
8. החלפת אינטרקום ישן — מה צריך לדעת

Requires building the route (`/new-article` skill covers it), plus an `Article` JSON-LD builder —
`lib/structured-data.ts` has none. Needs a **named author** (§2.4). ✅ The route and the builder
shipped 2026-08-30: `articleJsonLd()` emits `Article` on all ten guides, with the business `@id` as
author — the named author is still open (§2.4).

### 3.4 Brand pages

`BRANDS` lists Hikvision, Dahua, Provision-ISR, Risco, Ajax, Pima, Commax — and there is not one page
about any of them. "התקנת מצלמות Hikvision" and "מערכת אזעקה Ajax" are real, commercially-intent
queries with far less competition than the generic terms.

**Constraint:** copy must say _we install these brands_, never imply authorization or dealership
unless confirmed ([business-facts.md](business-facts.md) §D).

### 3.5 Service × city — selectively, and last

60 theoretical intersections against 16 published pages. **Do not build the matrix** — that is how a
doorway farm gets built, and the ten existing city pages already fail the test. (✅ They pass the
mechanical check since 2026-08-30 — [content-standards.md](content-standards.md) §2; the per-city
business facts in business-facts §F are still 🔶.)

Build only where all three hold: real local demand, something genuinely city-specific to say, and a
service worth the page. Best candidates:

| Intersection                               | Rationale                                                                     |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| `construction-guidance` × תל אביב / רמת גן | where the towers are; flagship geography follows construction, not population |
| `access-control` × ראשון לציון / חולון     | large residential blocks, active ועדי בתים                                    |
| `intercom` × גבעתיים / רמת גן              | older stock replacing legacy intercoms                                        |

### 3.6 Case studies

Real projects with permission — property type, problem, what was specified, what changed. Feeds
`/projects/` (which currently presents work with no provenance), gives the flagship proof, and is the
only content type that simultaneously serves E-E-A-T, conversion and rankings. (Since 2026-11-02
`/projects/` is a 301 to `/gallery/`, whose illustrations claim no job — CLAUDE.md §15.)

---

## 4. Phase 4 — Authority, engagement, compounding (ongoing, start in parallel)

### 4.1 Local citations and NAP consistency

Build consistent listings across the Israeli directory landscape — b144, Zap, dun's100, עסקים
מומלצים, municipal and trade directories. Every one must match the site's NAP **exactly**, which is
why the address decision (§2.4) gates this.

### 4.2 A review generation loop

Not a one-off ask. A post-installation flow — SMS or WhatsApp with a direct GBP review link, sent when
satisfaction is highest. This is what replaces the invented testimonials with real ones, and reviews
are the strongest local ranking factor available.

### 4.3 Link acquisition

Realistic sources for this business, roughly in order of tractability: equipment suppliers and
importers (partner pages), construction and real-estate trade publications (the flagship is a genuine
story), Israeli contractor and יזמים associations, local business associations, and municipal supplier
lists. Case studies (§3.6) are the linkable asset.

### 4.4 Engagement tools

Interactive content that earns time-on-page, links, and qualified leads:

- **"כמה מצלמות אני צריך?"** — a short calculator by property size and type.
- **"איזו מערכת מתאימה לי?"** — a 4–5 question guided recommender that ends in a lead form with the
  answers pre-filled. This doubles as conversion-rate work.
- **Coverage diagram** — an interactive floorplan showing camera placement logic.

All must be static-export compatible (client components, no API routes) and keyboard-accessible.

### 4.5 Real photography

Since 2026-11-03 the site carries AI renderings (CLAUDE.md §15) — on 43 routes with 126 placements
since 2026-11-13 — as local `/images/` WebP through the fleet page-images toolkit. Real installation
photography would still improve conversion, E-E-A-T and engagement; each real photo enters as
`owner-supplied`. The provisioned Cloudflare pipeline: `@ishub/site-kit`'s `mediaUrl` and
`srcsetFor` are present and unused (`SiteImage` renders only local files); the pipeline serves only
the share card (`og:image` and the JSON-LD `image`), and the `preconnect` to `imgquarry.com` is used
since 2026-10-12 by the live kit's status read. **Never** `next/image` optimization —
`output: "export"` forbids it.

---

## 5. Navigation and information architecture

Target structure once Phase 3 lands:

```
/                       homepage
/services/              hub -> 6 services
  /services/{slug}/       -> sub-pages by audience where volume justifies
/service-areas/         hub -> cities (LINKED FROM NAV — today it is not) ✅ in the nav 2026-08-17
  /service-areas/{city}/
/construction/          the B2B funnel entry (canonical owner of the flagship term)
/{audience}/            property-type pages (§3.2)
/guides/                editorial hub (§3.3)
/מחירים/                 cost explainer (§3.1)
/projects/              case studies (§3.6)
/about/ /reviews/ /faq/ /contact/ /legal/*
```

> **Status 2026-11-14:** built as `/pricing/` (not `/מחירים/`), `/solutions/{slug}/` for the §3.2
> property-type pages, and `/guides/`. `/projects/` is a 301 to `/gallery/` since 2026-11-02
> (CLAUDE.md §15 D2).

Navigation changes:

- Services dropdown already exists and is keyboard-reachable via `group-focus-within` — extend it
  rather than replacing it with a mega-menu. (Open gap, 2026-11-14: it cannot be dismissed with
  Escape and has no `aria-expanded` — WCAG 2.1 SC 1.4.13.)
- Add **אזורי שירות** and **מדריכים** to the primary nav. (✅ אזורי שירות since 2026-08-17;
  מדריכים is in the footer's quick links, not the primary nav.)
- Footer gets a city column and a guides column. (Not built as columns: the footer's quick links
  carry `/service-areas/` and `/guides/`.)
- Breadcrumbs on every nested route (three `/legal/*` pages currently lack them). ✅ Added
  2026-08-17.
- Every page should reach any other in ≤3 clicks.

**Two funnels, visibly separated.** A יזם landing on the homepage should find the construction path
within one scroll; a homeowner should not have to read B2B language. A distinct homepage band for the
professional buyer is the cheapest version of this.

---

## 6. Performance

Current: `out/` ≈ 5.2 MB, 87.4 kB gzipped shared JS, per-route JS 219 B — already good.

> **Status 2026-11-14.** framer-motion was removed on 2026-08-30 (`Reveal` is a CSS transition).
> Page images ship since 2026-11-03 (`out/` ≈ 18 MB, `out/images/` ≈ 5 MB, within the CLAUDE.md §15
> budgets). [performance-guidelines.md](performance-guidelines.md) §4 corrects the fonts row (228 KB
> is the size on disk, not the wire cost), and its §8 holds the first measurement with images. The
> `imgquarry.com` preconnect is no longer dangling: the live kit's status read uses it since
> 2026-10-12.

| Item                          | Detail                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fonts — the dominant cost** | 228 KB across 11 woff2 files, two families (Rubik + Heebo) with Hebrew coverage. With no raster images, this drives LCP. Question whether both families earn their bytes; one family at two weights would roughly halve it. Corrected in performance-guidelines.md §4: 228 KB is the size on disk, and the page images ship since 2026-11-03 |
| **framer-motion**             | 173 KB raw, on nearly every route via `Reveal`, for a fade-and-rise. A CSS `@keyframes` + `IntersectionObserver` replacement drops the largest chunk. Measure first. ✅ Removed 2026-08-30                                                                                                                                                   |
| **Dangling preconnect**       | `imgquarry.com` is preconnected and never requested. Note the deploy script's output gate _requires_ it, so removing it fails the deploy by design — resolve deliberately. ✅ Used since 2026-10-12 by the live kit's status read                                                                                                            |
| **Clean builds**              | `rm -rf .next out` before any production build; a polluted `.next/` can emit dev chunks                                                                                                                                                                                                                                                      |

Add images only through the page-images toolkit and its gate (CLAUDE.md §15).

---

## 7. Security

| Item                   | Priority                                                                                                                                                                                                                                                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CSP**                | None today. Unusually tractable here — the only inline script is the GTM bootstrap and the site loads no images, so a hash-based policy can be tight. Start in `Report-Only`. ✅ Report-Only since 2026-08-30, with three hashed inline scripts (the GTM bootstrap and two live-kit scripts); the images are local `/images/` files since 2026-11-03 |
| **Verify on the wire** | HSTS _is_ present but comes from the Cloudflare zone, not `public/_headers`. Never report a header missing without `curl -sSI`                                                                                                                                                                                                                       |
| **Form hardening**     | Honeypot exists; ensure it is `aria-hidden` + `tabindex="-1"` so screen-reader users aren't silently rejected. Rate limiting is a Web3Forms-side control. ✅ The honeypot is `aria-hidden` with `tabIndex={-1}`                                                                                                                                      |
| **Dead code**          | `lib/validation.ts` diverges from the form's inline regex. ✅ Fixed 2026-08-17: it is the one validator, and `LeadForm` imports it                                                                                                                                                                                                                   |
| **Dependencies**       | `npm audit --omit=dev`, judged by whether the path is reachable in a static export                                                                                                                                                                                                                                                                   |

---

## 8. Accessibility (also a ranking and legal concern)

`app/legal/accessibility/page.tsx` publicly declares IS 5568 + WCAG conformance. Israeli law makes an
inaccurate statement an exposure, so this is not optional polish.

- **`accent` (#06b6d4) is 2.5:1 on white** — an AA failure for text — but 6.3:1 on the navy.
  `accent-alt` is 2.2:1 / 7.2:1. Both are surface colours, never body text on a light background.
- **framer-motion ignores the global `prefers-reduced-motion` CSS block** — motion components must
  call `useReducedMotion()` themselves. (✅ Moot since 2026-08-30: framer-motion is gone, and
  `Reveal` is a CSS transition the global block covers.)
- `BeforeAfterSlider` must be keyboard-operable; drag-only is a 2.1.1 failure. (Removed 2026-11-02
  with `/projects/`; the rule holds for any future slider — eeat-and-trust.md §9.)

> **Status 2026-11-14:** axe-core (WCAG 2.1 A/AA) reports 0 violations on all 49 routes at 375 px and
> 1366 px. One known gap remains: the desktop «שירותים» dropdown cannot be dismissed with Escape and
> has no `aria-expanded` (SC 1.4.13).

---

## 9. Measurement

Instrument before building, or none of this is provable.

| Metric                                                     | Where                                     |
| ---------------------------------------------------------- | ----------------------------------------- |
| Calls, WhatsApp clicks, form submits — by page and surface | GTM via `data-cta` (§1.6)                 |
| Lead quality — which service, which city, which funnel     | form field + event params                 |
| Impressions/clicks/position by page and query              | Search Console, segmented consumer vs B2B |
| Indexation and crawl of the reconnected cluster            | Search Console coverage                   |
| Core Web Vitals field data                                 | CrUX / Search Console                     |
| GBP views, calls, direction requests                       | Google Business Profile                   |

**Review cadence:** weekly during Phases 1–2, monthly thereafter. Expect no ranking movement for 4–8
weeks after Phase 2 — Israeli local SERPs are slow, and the site is starting from a near-zero authority
base.

---

## 10. Owner decisions that block work

These gate more of the plan than any engineering task. In rough order of impact:

1. **Street address** — publish, or run address-free deliberately? Gates schema, citations, GBP.
2. **Google עסק שלי** — does a profile exist? Claimed? This is the biggest local lever.
3. **The five invented testimonials** — real quotes, or remove? Currently a live trust and policy risk.
4. **Owner's name and a photo** — the cheapest large E-E-A-T gain available.
5. **Licence, insurance, certifications** — what is genuinely held? — answered 2026-11-02 and
   2026-11-13: insured («מבוטחים», no carrier named); no licence or standard to name; certification
   🔶 (business-facts §D, §K).
6. **Warranty terms** — length, scope, exclusions. — answered 2026-11-02: 1 year, on the
   installation work and the equipment; exclusions and a written document still 🔶 (§D, §E1).
7. **Price ranges** — enough to build §3.1 honestly. — asked 2026-11-13: no numbers yet, so
   `/pricing/` explains cost drivers only (§E, §K). Still open.
8. **AI crawler policy** — the Cloudflare zone currently blocks ClaudeBot, GPTBot and Google-Extended.
   — checked on the wire 2026-11-14: the live `robots.txt` is the repo's own (`app/robots.ts`) with
   no managed block in front of it. The zone setting stays the owner's.
9. **Brand relationships** — installer, or authorized dealer? Determines what §3.4 may claim.
10. **Real photography** — can we photograph installations, with permission?

Every one of these has a row in [business-facts.md](business-facts.md). **Nothing gets written as fact
until it is answered there.**

---

## Sequencing summary

| Phase | Weeks   | Focus                                                 | Gate to exit                                         |
| ----- | ------- | ----------------------------------------------------- | ---------------------------------------------------- |
| 1     | 1–2     | Link graph, conversion leaks, instrumentation         | Zero unreachable routes; CTAs measured               |
| 2     | 3–6     | Depth, answer blocks, trust surface, schema           | Every page over floor; GBP live; no invented reviews |
| 3     | 6–12    | Pricing, audience pages, guides, brands, case studies | New surfaces indexed and linked                      |
| 4     | ongoing | Citations, reviews, links, tools, photography         | Compounding authority                                |

**The one-sentence version:** fix the link graph and the form this week, make the existing 28 pages
genuinely worth ranking over the next month, then expand into cost, audience and editorial surfaces —
while the owner unblocks the trust facts that gate everything about authority.
