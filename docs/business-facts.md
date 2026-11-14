# Business facts — intake sheet

The register of what this business has **confirmed** versus what the site currently **asserts without
a source**. `hebrew-copywriter`, `new-service`, `new-city` and `new-article` write against it;
`eeat-trust-auditor` and `seo-auditor` audit against it.

**The rule:** if a fact is not in `site.config.json`, `lib/site.ts` or `data/*.ts`, it may not be
stated as fact. Mark it `// TODO(confirm)` in code and add a row here. **Never invent a value to
close a gap** — absent always beats fabricated.

Status key: ✅ confirmed · 🔶 unconfirmed, do not state · ❌ contradicted or non-compliant.

Last audited: **2026-11-14**, against a fresh build of the current tree (first audit 2026-08-16);
§E1 and §K added **2026-11-13** (the GEO framework pass, and the owner's answers the same day).

---

## A. Identity & contact — solid

| Fact              | Value                                                                           | Status | Source                                                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Brand (he)        | וויז'ן סקיוריטי                                                                 | ✅     | `site.config.json` `brandName`                                                                                                                                                                         |
| Brand (en)        | Vision Security                                                                 | ✅     | `brandNameEn`                                                                                                                                                                                          |
| Domain            | https://visionsecurity.co.il                                                    | ✅     | `url`                                                                                                                                                                                                  |
| Founded           | **2014**                                                                        | ✅     | `foundedYear` — free to state ("מאז 2014" too); the roster still lists it in `_needsConfirmation` ([manifest-assumptions.md](manifest-assumptions.md)) — owner to confirm; no new placement until then |
| Phone             | 055-6601006 / +972556601006                                                     | ✅     | `contact.phoneDisplay` / `phoneE164`                                                                                                                                                                   |
| WhatsApp          | same number                                                                     | ✅     | `contact.whatsappE164`                                                                                                                                                                                 |
| Email             | info@visionsecurity.co.il                                                       | ✅     | `contact.email`                                                                                                                                                                                        |
| Hours             | א׳–ה׳ 08:00–18:00 · ו׳ 08:00–13:00                                              | ✅     | `schema.openingHours`                                                                                                                                                                                  |
| Emergency service | שירות חירום 24/7                                                                | ✅     | owner in chat, 2026-11-13 (§K) — `EMERGENCY_LINE` in `lib/site.ts`; no response time                                                                                                                   |
| Business type     | HomeAndConstructionBusiness                                                     | ✅     | `schema.type` — set in the roster on 2026-11-14 (it was `SecuritySystemInstaller`, which is not a schema.org type)                                                                                     |
| Price range       | ₪₪                                                                              | ✅     | `schema.priceRange`                                                                                                                                                                                    |
| Specialisation    | low-voltage systems — cameras, alarms, intercom, access control, infrastructure | ✅     | the service catalogue (`data/services.ts`, CLAUDE.md §1); «התמחות במערכות מתח נמוך» in `TRUST_FACTS`                                                                                                   |

### A1. Street address — **missing entirely**

| Question                 | Status                          |
| ------------------------ | ------------------------------- |
| Street address           | 🔶 **absent from the manifest** |
| Should it be public?     | 🔶 owner decision               |
| ח.פ. / עוסק מורשה number | 🔶 absent                       |

**Impact.** The LocalBusiness JSON-LD carries **no `PostalAddress`**. This is the single biggest cap
on local-SEO strength and on visitor trust — a security company that will be inside your home or on
your building site, with no verifiable place of business. Since the node became a valid
`LocalBusiness` subtype (`HomeAndConstructionBusiness`, 2026-11-14), Google's Rich Results Test
reports the missing `address`. That is expected until this section is answered — never fill it in
with a guess.

A service-area business can legitimately hide its address on Google עסק שלי while defining service
areas — but the profile must exist and match the site. Either supply an address, or make an explicit
decision to run address-free and record it here.

**Blocks:** complete `LocalBusiness` schema · Google עסק שלי consistency · footer NAP block.

---

## B. Proof & authority — the site has none

| Fact                   | Status          | Detail                                                                                                                        |
| ---------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `schema.sameAs`        | 🔶 `[]`         | no external profile of any kind                                                                                               |
| Facebook               | 🔶 empty string | `lib/site.ts` `SITE.social.facebook`                                                                                          |
| Instagram              | 🔶 empty string | `SITE.social.instagram`                                                                                                       |
| Google עסק שלי profile | 🔶 unknown      | `SITE.social.googleReviews` is a `google.com/search?q=…` **query URL**, not a profile — the "reviews on Google" CTA dead-ends |
| Real reviews           | 🔶 none exist   | see C                                                                                                                         |
| Named owner            | 🔶 none         | `app/about/page.tsx` says "בפיקוח אישי של בעל החברה" — never named                                                            |
| Named technicians      | 🔶 none         | The two figures in the page images are AI characters, never named and never presented as staff (§J)                           |
| Rating / volume stats  | ✅ removed      | the "5.0" and "מאות פרויקטים מרוצים" stats left `app/about/page.tsx` on 2026-11-02 (owner, §J)                                |

**Nothing outside this site corroborates a single claim it makes.** That is the ceiling on both E-E-A-T
and AI citability, and no amount of copy fixes it.

**Blocks:** `sameAs` · any Review/AggregateRating · author entities · `/reviews/` credibility.

---

## C. `data/testimonials.ts` — ❌ five fabricated testimonials, live

The file ships five testimonials — "יוסי" (יזם למגורים), "מיכל" (בעלת עסק), "דני" (בית פרטי),
"רונן" (מנהל עבודה), "שירה" (ועד בית) — each with an invented quote and **`rating: 5`**. Its own
header comment says so:

```ts
/** TODO(client): replace with real, verified Google reviews (brief.md Part D4). */
```

They render as visible copy on `/` and `/reviews/`.

**Two facts to keep straight:**

1. They are **not** in the JSON-LD graph, and none of the seven builders in `lib/structured-data.ts`
   can emit `Review` or `AggregateRating`. Verified: `grep -rl 'aggregateRating\|"@type": *"Review"'
out --include=index.html` returns nothing.
2. **That is the line.** Visible invented testimonials are a trust and consumer-protection problem.
   Putting them into structured data additionally makes it a **Google policy violation** and is a
   stop-ship in `/qa-build-gate`.

**Resolution — owner action required.** One of:

- supply real, attributable customer quotes with permission (best), or
- replace with non-testimonial trust signals — project counts, equipment brands, process — and link
  to a real Google profile, or
- remove the section until real reviews exist.

**Do not deepen, extend or rewrite these.** Do not add ratings.

> **2026-10-12 — still live, and fenced off from the live surfaces.** The five testimonials still
> render on `/` and `/reviews/`: the live-kit change (CLAUDE.md §14) did not touch them, and the
> resolution above is still the owner's to choose. `live.config.mjs` `forbiddenSources` now lists
> this file — with the section and stars that present it, `/reviews/`, `/projects/` (§G; since
> 2026-11-02 `/gallery/` and `content/images/` in its place), the trust bar (§D) and the about
> page (§B) — so no announcement-bar line or seasonal card may cite them: the
> register gate fails one that does, linked or not (mutation-tested 2026-10-12). It does not read
> an updates-strip item's source, which names a commit or a deploy — check that one by eye.

---

## D. Credentials & warranty — warranty and insurance confirmed; licence, standard and brand authorization not

| Claim                              | Where                                                                                                        | Status                                                                                                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| "צוות טכנאים מוסמך למתח נמוך"      | `app/about/page.tsx` meta description                                                                        | ✅ softened 2026-11-02 to «טכנאים ומתקינים למתח נמוך»; every «מוסמך» claim left the site (§J)                                                                |
| Any licence (רישיון)               | —                                                                                                            | 🔶 owner: no licence to name (2026-11-13, §K) — never state or imply one                                                                                     |
| Insurance (ביטוח)                  | `TRUST_FACTS` «מבוטחים»                                                                                      | ✅ insured — owner in chat, 2026-11-13 (§K). No carrier or policy type given, so none is named                                                               |
| Warranty term / scope / exclusions | `TRUST_FACTS` (`trustFactText("warranty")`): `data/faqs.ts`, `data/process.ts`, «בקצרה», trust bar and strip | ✅ **1 year, on the installation work and on the equipment** (owner, 2026-11-02, in chat). Exclusions not stated                                             |
| Standards compliance (ת״י)         | —                                                                                                            | ❌ owner: no standard to name (2026-11-02). Every «לפי תקן» claim was softened                                                                               |
| Brand authorization / dealership   | `BRANDS` in `lib/site.ts`                                                                                    | 🔶 the list is Hikvision, Dahua, Provision-ISR, Risco, Ajax, Pima, Commax. Copy may say _we install these_; it may **not** imply authorization without proof |

For a security installer, licensing and insurance are among the strongest trust signals available and
are exactly what a cautious buyer checks. Insurance is now stated («מבוטחים» — owner, 2026-11-13, §K;
no carrier or policy named), and so is the 1-year warranty on the installation and the equipment
(2026-11-02, §J). No licence (owner, 2026-11-13) and no standard (2026-11-02) can be named, no
certification is claimed («מוסמך» softened 2026-11-02), and no written warranty document is on
record (§E1: not asked yet, 🔶 — never «אחריות בכתב»).

**Blocks:** any «מוסמך»/«מורשה»/«רישיון» phrasing · any licence, certification or standard badge ·
«אחריות בכתב» or warranty exclusions (§E1) · a trust-bar or strip badge for anything outside
`TRUST_FACTS`.

---

## E. Commercial terms — the free survey and "no charge beyond the quote" confirmed; no price, payment terms or SLA

| Fact                                      | Status                                         |
| ----------------------------------------- | ---------------------------------------------- |
| Any price or price range (beyond `₪₪`)    | 🔶 none                                        |
| Free site survey?                         | ✅ yes — owner in chat, 2026-11-13 (§K)        |
| Payment terms / financing                 | 🔶 unconfirmed                                 |
| Response / lead-time SLA                  | 🔶 unconfirmed                                 |
| Service or maintenance contracts          | 🔶 unconfirmed                                 |
| What support follows the 1-year warranty? | 🔶 owner — the site promises only the warranty |

`/pricing/` exists and explains **cost drivers**, not prices — deliberately, and it carries a
`TODO(confirm)` in its header comment (`app/pricing/page.tsx`). Neither it nor `/faq/` may imply a
price the business has not set. The moment a real range is confirmed here, that page can carry it.

### E1. Asked for by the GEO framework pass (2026-11-13) — the owner answered the same day (§K)

The framework wanted each service page's answer block to carry a price range and a job duration, and
a top-of-page badge row with certification, a standard, a multi-year written warranty and insurance.
None was confirmed when the pass ran, so none shipped then: the service pages carry a **cost model**
(what the price is built from) and the confirmed **1-year warranty** instead (§D). The owner answered
that evening (§K): insurance («מבוטחים») and the home-install duration are now stated, and the badge
row (`TrustStrip`) shows confirmed facts only. Still unconfirmed and unshipped: a price range, a
written warranty document, a licence, a certification, a standard. Each row below unblocks one
piece.

| Fact the owner can confirm                                       | Status  | Unblocks                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A price range per service (e.g. a 4-camera home kit)             | 🔶      | owner 2026-11-13: no numbers yet — `/pricing/` keeps the cost drivers                                                                                                                                                                                                                                                                                                           |
| A typical job duration per service                               | ✅ home | home installs: one working day as a rule (the line below); no other service has a confirmed figure                                                                                                                                                                                                                                                                              |
| After-hours or emergency call-outs                               | ✅      | 24/7 emergency service — `EMERGENCY_LINE` in `lib/site.ts`: hero button (`data-cta="hero-emergency-call"`), trust bar, TrustStrip (`/construction/`, the service, city and solution pages, `/pricing/`, `/service-areas/`), the contact block (`LeadCaptureSection`), `/contact/thank-you/`, footer, and the JSON-LD `contactPoint` and business description (no response time) |
| A written warranty document (scope, exclusions)                  | 🔶      | not asked yet — say «שנת אחריות», never «אחריות בכתב»                                                                                                                                                                                                                                                                                                                           |
| Licence / insurance / installer training                         | ✅ / 🔶 | insured ✅ («מבוטחים»); no licence to name (owner chose «insured only»); training 🔶                                                                                                                                                                                                                                                                                            |
| Free site survey                                                 | ✅      | «סיור ואפיון בנכס ללא עלות» — `TRUST_FACTS`, the service pages' quote line, the JSON-LD business description                                                                                                                                                                                                                                                                    |
| «התקנה ביתית סטנדרטית מסתיימת לרוב ביום עבודה אחד»               | ✅      | `data/faqs.ts` (on `/` and `/faq/`) and the «בקצרה» box of cctv, alarm-systems and intercom                                                                                                                                                                                                                                                                                     |
| No charge beyond the quote («מה שלא כתוב בהצעה לא מופיע בחשבון») | ✅      | `/pricing/`, the installer guide and a `/reviews/` highlight card                                                                                                                                                                                                                                                                                                               |

**Context only — never copy into this site.** The three benchmark competitors read on 2026-11-13
(2cctv.co.il, alsec.co.il, ibi-security.com) publish 4-camera home packages from roughly ₪2,490 to
₪4,650, and two advertise 24-month warranties. Those are _their_ claims, some self-contradictory; they
are listed here so the owner can decide whether to publish their own, not as a source for ours.

---

## F. Coverage — two lists that don't match

| Source                                          | Value                                                                                                 |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `SITE.coreAreas` + Country ישראל → `areaServed` | מרכז הארץ · גוש דן · השרון; «שירות ארצי בתיאום» stays in copy and in the JSON-LD business description |
| `data/cities.ts` (10 city pages)                | תל אביב · רמת גן · גבעתיים · הרצליה · רעננה · כפר סבא · פתח תקווה · ראשון לציון · חולון · נתניה       |

| Question                                            | Status                                                                                                                                                              |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Is "שירות ארצי בתיאום" a real capability?           | ✅ yes, by arrangement — owner in chat, 2026-11-13 (§K)                                                                                                             |
| Any size condition on nationwide service?           | 🔶 owner to confirm — §K named none; since 2026-11-14 the copy states none (the «פרויקטים גדולים» limit, which no row recorded, left the FAQ and `/service-areas/`) |
| Do all ten cities get genuine same-quality service? | 🔶 unconfirmed                                                                                                                                                      |
| Is there a callout fee outside the core area?       | 🔶 unconfirmed                                                                                                                                                      |

**Also:** the ten city pages were rebuilt on public city facts (neighbourhoods, building stock, a
local working note — `data/cities.ts`, 2026-08-17) and pass the doorway test (`content-standards.md`
§2) mechanically since 2026-08-30 (`scripts/doorway-check.mjs`). Each still needs at least three
locally-true facts, or the page should not exist. What stays 🔶 below is the business side — a real
local job, response reality in that city — which only the owner can give. **If nothing true and
specific can be said about a city, record that here rather than padding the page.**

| City        | Owner-confirmed local facts (a job, response reality)? |
| ----------- | ------------------------------------------------------ |
| תל אביב     | 🔶                                                     |
| רמת גן      | 🔶                                                     |
| גבעתיים     | 🔶                                                     |
| הרצליה      | 🔶                                                     |
| רעננה       | 🔶                                                     |
| כפר סבא     | 🔶                                                     |
| פתח תקווה   | 🔶                                                     |
| ראשון לציון | 🔶                                                     |
| חולון       | 🔶                                                     |
| נתניה       | 🔶                                                     |

---

## G. Portfolio & imagery

| Fact                            | Status                                                                             |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| Real project photography        | 🔶 none — the 71 images installed 2026-11-03 are AI renderings under the note (§J) |
| `/projects/` content            | ✅ gone: a 301 to `/gallery/`, whose words claim no job (2026-11-02)               |
| Permission to show client sites | 🔶 unconfirmed                                                                     |

**Images here are illustrations under one site-wide note, and the honesty rule lives in the words.** Every image is an AI rendering of how this kind of work looks, unless its manifest entry says `owner-supplied`. A rendering may show a figure, a device, a building type or a typical fault. No alt, caption, heading or nearby sentence may present it as a job we did, a place, a customer, a date, a count, a result, a device we supply or a member of our staff. The two figures are synthetic characters, never named, never called staff, never given a company role (owner, manager, team member) or a quote. One note carries the disclosure: footer, `/gallery/`, under the team figure. There is no per-image label. A rendering, or a sentence, that presents an image as our real installation remains the same category of problem as an invented testimonial.

The owner's personal supervision of the work is confirmed (2026-11-02), so «בפיקוח בעל החברה» stays.

---

## H. Infrastructure — owner-only changes

| Item                         | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cloudflare AI-crawler policy | 🔶 the owner's zone setting, never confirmed. Audited 2026-08-16: the zone's managed `robots.txt` blocked ClaudeBot, GPTBot and Google-Extended. Observed on the wire 2026-11-14: the live file equals `out/robots.txt` (from `app/robots.ts`) for every user agent tried, GPTBot and ClaudeBot included — no managed block, nothing disallowed; firewall blocking of verified bots cannot be tested from outside. Re-check the wire before claiming either way (`/aeo-answer-content`)                                                                                     |
| Email Address Obfuscation    | ✅ must stay **off** (it 404s `mailto:` links)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| GTM container `GTM-KWGGH438` | ✅ fleet-shared; per-site GA4 routing lives in the container. Checked 2026-11-14 (container v12): on visionsecurity.co.il it runs only GA4 (`G-N8HTL9H943`, by hostname lookup) — the config tag, `cta_click`, `contact_click`, the lead events and the live-surface events; no ads tag, no pixel, no custom HTML. The GA4 property has **user-provided data collection with automatic detection on** (email, phone, address; Google signals off): an owner decision. `/legal/privacy/` discloses it and depends on it — that paragraph goes if the setting is switched off |
| Google site verification     | ✅ token in `app/layout.tsx`, and since 2026-11-14 also in the roster (`analytics.googleSiteVerification`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

---

## I. Live surfaces — the owner's answers of 2026-10-12

Asked on the fleet wording sign-off page for the announcement bar, the seasonal card and the
updates strip (CLAUDE.md §14); all five answered by the owner on **2026-10-12**.

| Question                                                                                  | Owner's answer                                                            | Status                                                                                                       | Where it lives                                                                                                                  |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Does Vision Security keep installing and servicing under Home Front Command restrictions? | Yes — keep the wartime line ״פועלים בכפוף להנחיות פיקוד העורף״            | ✅                                                                                                           | `reduced` in `content/live/_campaigns.mjs` — on every page, only while the fleet switch says `reduced`                          |
| The bar's lines, the card and the updates, as drafted?                                    | Approved (fingerprint `3dd60aa1ed3e`)                                     | ✅                                                                                                           | `approved` in both registers                                                                                                    |
| May the card open outside the hours in §A?                                                | Yes — at all hours (fleet-wide); never on Shabbat, chag or a memorial day | ✅                                                                                                           | [ux-cro-security.md](ux-cro-security.md) §6                                                                                     |
| One GTM trigger for the card's events across the fleet, or one per site?                  | One shared trigger for the whole fleet                                    | ✅ decided; trigger widened — checked on the wire 2026-11-01 (CLAUDE.md §14) and in the container 2026-11-14 | [data-tracking-infrastructure.md](data-tracking-infrastructure.md) §3                                                           |
| Anything real and recent for the homepage updates strip?                                  | Nothing — the strip ships as is                                           | ✅                                                                                                           | `content/live/_updates.mjs`: newest item 30/08/2026, so the strip hides itself from 14/10/2026 until a newer real item is added |

**What the wartime answer covers.** Only that the business keeps working under Home Front Command
restrictions. It confirms no wartime hours, response time or coverage — those stay as §A, §E and §F
record them.

---

## K. The GEO pass — the owner's answers of 2026-11-13

Asked in chat after the GEO framework pass (§E1). The owner answered «confirm all business facts», then
three follow-ups that needed specifics before anything could be published.

| Question                                         | Owner's answer                    | Status  | Where it lives                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------ | --------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Price ranges per service?                        | No numbers yet                    | 🔶      | `/pricing/` cost drivers; no «טווחים» block                                                                                                                                                                                                                                                                                           |
| Licence and insurance?                           | Insured only — no licence to name | ✅ / 🔶 | `TRUST_FACTS` «מבוטחים»                                                                                                                                                                                                                                                                                                               |
| Calls outside the opening hours?                 | 24/7 emergency service            | ✅      | `EMERGENCY_LINE`: hero button (`data-cta="hero-emergency-call"`), trust bar, TrustStrip (`/construction/`, the service, city and solution pages, `/pricing/`, `/service-areas/`), the contact block (`LeadCaptureSection`), `/contact/thank-you/`, footer, and the JSON-LD `contactPoint` and business description (no response time) |
| A free site survey?                              | Yes                               | ✅      | `TRUST_FACTS`, the quote line in `ServiceBuyerBlocks`                                                                                                                                                                                                                                                                                 |
| «התקנה ביתית סטנדרטית … ביום עבודה אחד»          | Confirmed                         | ✅      | `data/faqs.ts`, «בקצרה» of cctv / alarm-systems / intercom                                                                                                                                                                                                                                                                            |
| «מה שלא כתוב בהצעה לא מופיע בחשבון»              | Confirmed                         | ✅      | `/pricing/`, the installer guide, a `/reviews/` highlight card                                                                                                                                                                                                                                                                        |
| «שירות ארצי בתיאום»                              | Confirmed, by arrangement         | ✅      | `SITE.coverageLine` — footer, the contact block, «בקצרה», the city block on the service pages and `/services/`, the JSON-LD business description; `NATIONWIDE_LINE` in the homepage band and the default meta description; «ובשאר הארץ בתיאום מראש» in the FAQ and on `/service-areas/`                                               |
| Who lays the low-voltage conduit in a new build? | We do («me»)                      | ✅      | construction and infrastructure copy, the new-construction guide                                                                                                                                                                                                                                                                      |

**What it does not cover.** No price, no licence, no insurance carrier or policy type, no response time
for the 24/7 line, and no duration for anything but a standard home installation. Still open elsewhere:
the founding-year confirmation the roster asks for (§A), the street address (§A1), external profiles
and real reviews (§B, §C), brand authorization (§D), payment terms, maintenance contracts and what
support follows the warranty (§E), a size condition on nationwide service and the per-city facts
(§F).

---

## Verified during the 2026-08-16 audit — no action needed

- `foundedYear: 2014` is real; "מאז 2014" is free to state. (2026-11-14: the roster still lists
  `foundedYear` in `_needsConfirmation` — owner to confirm; see §A.)
- No `Review` or `AggregateRating` reaches the JSON-LD graph.
- No `NEXT_PUBLIC_*` secret is committed. The Web3Forms key and GTM id are public by design.
- Every emitted page carries a self-referencing canonical and JSON-LD.
- Exactly one `<h1>` per route.

---

## J. Page images — the owner's answers of 2026-11-01 and 2026-11-02

Asked in chat while planning AI page images for every page (CLAUDE.md §15).

| Question                                           | Owner's answer                                                                                | Status | Where it lives                                                                                                                                               |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Who appears in the images?                         | Two AI characters, never named, never presented as staff                                      | ✅     | `Media Studio/sites/visionsecurity/site.json` (`personaKind: synthetic-unnamed`); the owner's labels only in the gitignored `refs/visionsecurity/CONSENT.md` |
| Where does the gallery live?                       | A new `/gallery/`; `/projects/` redirects to it                                               | ✅     | `app/gallery/`, `public/_redirects`                                                                                                                          |
| What about the unsourced claims?                   | Remove the stats, soften «מוסמכים», no images on `/reviews/`, no person near the testimonials | ✅     | §B, §D, CLAUDE.md §15 D3                                                                                                                                     |
| The plan, its Hebrew and the five image-free pages | Approved                                                                                      | ✅     | `content/images/notice.json`, CLAUDE.md §15 D4                                                                                                               |
| A standard you can name?                           | No                                                                                            | ✅     | §D; «לפי תקן» softened                                                                                                                                       |
| Warranty terms?                                    | 1 year, on the installation work and on the equipment                                         | ✅     | §D; `data/faqs.ts`, `data/process.ts`                                                                                                                        |
| Does the owner personally supervise the work?      | Yes                                                                                           | ✅     | «בפיקוח בעל החברה» stays                                                                                                                                     |
| Are the two Gemini sheets the right two men?       | Yes (the Downloads files are good)                                                            | ✅     | the gitignored `refs/visionsecurity/CONSENT.md`                                                                                                              |
| The prompt digest, batch `213ecea5` (94 prompts)   | Yes                                                                                           | ✅     | `Media Studio/prompts/visionsecurity/*.md` (`approved: 2026-11-02`)                                                                                          |
| The re-approval, batch `b9357d1b` (19 prompts)     | Yes: light-grey polo on the two figures, 8 people-free scenes simplified                      | ✅     | `Media Studio/sites/visionsecurity/style.md`, `slots.json`                                                                                                   |
| The D19 re-approval, batch `06a1e890` (9 prompts)  | Yes: home hero, about work and site detail people-free; the team photo on `/about/` only      | ✅     | CLAUDE.md §15 D19; `content/images/plan.json`                                                                                                                |
| The board, batch `8143b566` (71 frames)            | Approved all 71 (2026-11-03), no wording changed                                              | ✅     | `content/images/manifest.json` (`approved: 2026-11-03`), `public/images/`                                                                                    |

**Installed 2026-11-03.** 71 AI renderings on 37 routes (each ≥ 2; `/gallery/` 20), 108 placements with
reuse, ≈ 5 MB. Six show one of the two synthetic figures (light-grey polo, the company emblem), on
`/services/cctv/`, `/services/alarm-systems/`, `/services/access-control/`, `/pricing/`,
`/solutions/private-home/` and `/about/` (both figures, above the note). `services-intercom-main` was left
out after eight failed attempts; `/services/intercom/` keeps its two pair frames. Render spend about US$34.

**Since 2026-11-13** the same renderings also serve the six new guides as reuses (the user's choice
in chat; no new render, and no pixel, alt, caption or approval changed): 126 placements on 43 routes
(CLAUDE.md §15).

**What it does not cover.** The images are illustrations: they confirm no job, place, customer, count,
device model or result. Real photographs are still wanted — a cabinet, a conduit run, a finished camera
— and each would enter as `owner-supplied` and change the note to «חלק מהתמונות».
