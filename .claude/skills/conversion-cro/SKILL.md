---
name: conversion-cro
description: Lead conversion for Vision Security — the call → WhatsApp → form priority order, the mobile sticky bar and the desktop WhatsApp button, the lead form's escape hatches, phone validation and thank-you page that must not regress, the gaps still open (focus on an invalid submit, no page or city in the lead, untagged scroll-to-form buttons, the unused compact prop), TRUST_FACTS as the only trust claims and BRANDS as brands we install, "שקט נפשי" outcome framing, and the five fabricated testimonials treated as a conversion problem. Triggers: "improve conversions", "CRO pass", "לא מגיעות פניות", "the form isn't working", "form validation", "thank you page", "add click-to-call", "why aren't leads tracked", "trust signals", "המלצות".
---

# Conversion

Three actions, in priority order: **phone call to 055-6601006 → WhatsApp → lead form.** A security
buyer wants to talk to a person before someone drills into their walls; the form is the fallback for
a non-urgent after-hours request (an emergency has the 24/7 line, `EMERGENCY_LINE` in `lib/site.ts`)
and for the "I'm still comparing" visitor.

The chrome and the form's failure path are right — Gaps 1, 2, 5 and 6 below, and the call/WhatsApp
half of Gap 7, were fixed on 2026-08-17 and 2026-08-30. Still open: focus on an invalid submit, the
lead's missing page context, the untagged scroll-to-form buttons, and one trust asset that is
actively working against you.

## What already works — do not regress it

- `StickyContact.tsx` is `fixed inset-x-0 bottom-0 z-40`, a 50/50 call/WhatsApp grid, `lg:hidden`,
  with the matching spacer in `app/layout.tsx` (`<main id="main" className="flex-1 pb-16 lg:pb-0">`)
  so it never covers the footer. `z-40` sits under the `z-50` navbar — correct. From `lg` the same
  file renders a floating WhatsApp button (`data-cta="desktop-whatsapp"`).
- `LeadCaptureSection` closes **44 of the 47 content routes** — every one except the three `/legal/`
  pages — so each ends in a form plus phone, WhatsApp, email, coverage, hours and the 24/7 line.
- `trackEvent("lead_submit")` fires only on a **confirmed** Web3Forms success, then the form goes to
  `/contact/thank-you/` — not on the honeypot early-return, not on the local-dev simulation. Keep that
  exactly as it is.
- A missing access key in **production** surfaces an error instead of faking success. Silent
  fake-success would have hidden a total lead outage.
- Per-field errors wire `aria-invalid` + `aria-describedby` + `role="alert"`. The honeypot
  (`bot_trap`) is visually hidden and `tabIndex={-1}`.
- The accent CTA is navy-on-cyan at ≈6.4:1, documented at `components/ui/Button.tsx:16-17`. White on
  `#06B6D4` would fail AA. Do not "brighten" the CTA into an unreadable one.

## Gap 1 — the form's failure path was a dead end — ✅ Fixed 2026-08-17

All three submit-failure branches in `LeadForm.tsx` (no key in production, a failed response, a
thrown fetch) set `submitError` to «אירעה שגיאה בשליחה. נסו שוב, או פנו אלינו ישירות:», and the error
block renders two live actions under it: a `TEL_HREF` button (`data-cta="form-error-call"`) and a
`whatsappUrl()` button with its own fixed message (`data-cta="form-error-whatsapp"`). A validation
failure shows the per-field errors instead.

Keep both escape hatches. At the moment of peak intent — they typed their name and number and pressed
send — the site must hand them something to tap, not a paragraph.

## Gap 2 — the phone regex rejected real customers — ✅ Fixed 2026-08-17

`lib/validation.ts` is the single source of phone validity, and `LeadForm` imports
`isValidIsraeliPhone()` from it. It strips spaces, hyphens and dots, then accepts mobile `05X`,
landlines `02/03/04/08/09`, VoIP `07X` and the `+972` form of each. The old inline mobile-only regex
and the unused `validateLead` / `isHoneypotTripped` exports are gone. The flagship service
(`construction-guidance`) targets developers and contractors, who submit office landlines —
rejecting them rejected the highest-value lead type on the site. Never re-declare a phone regex in a
component.

| Input             | Result today | Note                                      |
| ----------------- | ------------ | ----------------------------------------- |
| `050-1234567`     | pass         |                                           |
| `0501234567`      | pass         |                                           |
| `+972-50-1234567` | pass         | a contact saved in E.164                  |
| `03-1234567`      | pass         | an office landline                        |
| `077-1234567`     | pass         | VoIP                                      |
| `972501234567`    | **reject**   | no `+` — still open                       |
| `(050) 123-4567`  | **reject**   | parentheses are not stripped — still open |

Also still open: the value is sent **as typed** (`phone` in the POST body), not normalised.

## Gap 3 — no focus management on invalid submit

`handleSubmit` in `LeadForm.tsx` sets the error state and returns. The messages render, but focus
stays on the submit button. A keyboard or screen-reader user gets a live-region announcement and no
idea where to go. Move focus to the first invalid input.

## Gap 4 — the lead arrives with no page context

The POST body in `LeadForm.tsx` sends `access_key`, a subject of `פנייה חדשה מהאתר — ${name}`,
`from_name`, `name`, `phone`, `service` and `message`. The `service` select is **optional** and
defaults to empty.

So a lead submitted from `/services/access-control/` or `/service-areas/herzliya/` or `/construction/`
arrives indistinguishable from one submitted from `/`. `LeadCaptureSection` closes 44 pages, most of
them with a distinct intent — the six service pages, `/construction/`, ten cities, six solutions, ten
guides — and the inbox sees none of it.

Fix — two hidden fields, zero added friction:

- `page` — `usePathname()` (the component is already `"use client"`).
- `city` — either derived from the route on the ten city pages, or an optional select. `LeadPayload`
  (`lib/types.ts`) has no `city` today, and nothing imports it: `LeadForm` builds its body inline.

Bonus: default the `service` select from the route on `/services/[slug]/` and `/construction/` so it
arrives pre-answered instead of blank.

## Gap 5 — there was no thank-you URL — ✅ Fixed 2026-08-17

Success redirects to `/contact/thank-you/` (`THANK_YOU_PATH` in `LeadForm.tsx`): a real static route,
`noindex` via `buildMetadata({ noindex: true })` and deliberately absent from `app/sitemap.ts`. It says
when we reply — «בהקדם בשעות הפעילות» with the hours, and outside them the 24/7 line at the number
shown — and offers call (`thankyou-call`) and WhatsApp (`thankyou-whatsapp`) as the second touch. It
promises **no response time**: none is confirmed (business-facts §E).

GTM gets a pageview it can count as a conversion; count it or `lead_submit`, not both
(`docs/data-tracking-infrastructure.md` §3). The honeypot gets the same redirect, so a bot and a person
look the same client-side.

## Gap 6 — WhatsApp was invisible on desktop — ✅ Fixed 2026-08-30

From `lg`, a floating WhatsApp button sits bottom-left under `dir="rtl"` (`StickyContact.tsx`,
`data-cta="desktop-whatsapp"`), and since 2026-11-13 the homepage hero carries a WhatsApp button
beside the call button (`hero-whatsapp`, `Hero.tsx`). The navbar keeps only the phone pill — the
primary desktop action.

Do not drop the desktop WhatsApp: it is the lowest-commitment of the three actions and the natural
choice for an evening desktop researcher who doesn't want to phone a stranger.

## Gap 7 — `data-cta` coverage — calls and WhatsApp ✅, the scroll buttons still open

GTM click triggers read `data-cta`. The naming contract is in `docs/data-tracking-infrastructure.md`
§2 (`header-call`, `service-cctv-call`, `form-error-whatsapp`, …): a `tel:` label ends in `-call` and a
`wa.me` label in `-whatsapp`, because the fleet-shared container (GTM-KWGGH438) counts a contact click
only on that suffix. Match the contract exactly — a novel suffix silently records nothing
(`hero-emergency` counted nothing until it became `hero-emergency-call` on 2026-11-14).

Every `tel:` and `wa.me` anchor in the export now carries one (2026-11-14: 584 anchors, 64 labels;
the page-scoped CTAs since 2026-08-17, the 404 and legal-page phone links since 2026-11-14). Still
untagged:

| Missing                                                              | Where                                                                                                                                                            |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `#lead-form` scroll buttons (only the hero's `hero-quote` is tagged) | `app/services/[slug]/page.tsx` (header + sidebar), `app/construction/page.tsx`, `app/solutions/[slug]/page.tsx` (header + sidebar), `app/guides/[slug]/page.tsx` |
| Footer, contact-block and legal-page email links                     | `Footer.tsx`, `LeadCaptureSection.tsx`, `app/legal/*/page.tsx`                                                                                                   |

`ButtonLink` spreads `...rest` onto both the `Link` and `<a>` branches (`components/ui/Button.tsx`),
so `data-cta` passes straight through — proven by `hero-quote` in `Hero.tsx`. There is no reason for
any of these to be missing.

Name the scroll buttons by destination intent under the same contract, e.g. `construction-quote`,
`service-cctv-quote` — they are a distinct funnel step from a call and should be countable separately.

## Trust signals — what is honest here

**Trust facts come only from `TRUST_FACTS` (`lib/site.ts`)** — the one list a component may show, each
item confirmed in `docs/business-facts.md`:

- `מאז ${SITE.founded} · מעל 10 שנות ניסיון` (§A — but the roster still lists `foundedYear` as
  unconfirmed, see `docs/manifest-assumptions.md`: add no new placement of the year until the owner
  confirms it)
- «אחריות שנה על ההתקנה ועל הציוד» (§D, §J)
- «שירות חירום 24/7» — `EMERGENCY_LINE`, with no response time (§K)
- «מבוטחים» — no carrier or policy type, because none was given (§D, §K)
- «סיור ואפיון בנכס ללא עלות» (§E, §K)
- «התמחות במערכות מתח נמוך» (§A)
- «ליווי אישי בפיקוח בעל החברה» (§G) — `namesOwner: true`, so a surface beside a person in a page
  image filters it out (CLAUDE.md §15 D19)

`TrustBar.tsx` renders all seven on the homepage; the hero shows four (`HERO_FACTS`); `TrustStrip`
(`components/ui/TrustStrip.tsx`) sits in the page header on 25 pages — the six `/services/` pages,
`/construction/`, the ten city pages, the six solution pages, `/pricing/` and `/service-areas/`. A
sentence that states a fact uses `trustFactText(key)` — never retype it.

**Never «מוסמכים».** The owner softened every «מוסמך» claim on 2026-11-02 (business-facts §D, §J), and
no licence, standard or certification is confirmed: a badge for one is fabrication.

**`BRANDS`** (`lib/site.ts`) — Hikvision, Dahua, Provision-ISR, Risco, Ajax, Pima, Commax — renders
twice: the homepage row under «מותגים שאנחנו מתקינים» (`TrustBar.tsx`) and the footer chips. These are
brands **we install**, names an Israeli buyer recognises — never "authorised", "dealer", «מורשה» or a
superlative: brand authorisation is 🔶 (business-facts §D). Consider surfacing the row on the service
detail pages too, where the buying decision actually happens.

**Frame on outcome, not hardware.** CLAUDE.md mandates "שקט נפשי", and the copy already lands it: the
hero paragraph in `Hero.tsx` ("שקט נפשי מלא"), `LeadCaptureSection.tsx` ("מוכנים לשקט נפשי אמיתי?"),
the `Testimonials.tsx` subtitle. Keep CTA copy in that register — "לתיאום שיחת תכנון"
(`app/construction/page.tsx`) converts better here than "קבלו מחיר" because the flagship sale is a
consultation, not a transaction. Avoid fear-mongering entirely; CLAUDE.md bans it and it reads as
cheap in this category.

## The fabricated testimonials are a CRO problem, not only a compliance one

`data/testimonials.ts` ships **five invented testimonials** — יוסי, מיכל, דני, רונן, שירה — each
`rating: 5`, under the comment `TODO(client): replace with real, verified Google reviews`. They render
live on the homepage (`<Testimonials />` in `app/page.tsx`) and they are the main body of `/reviews/`
(`app/reviews/page.tsx`), above three company-fact cards.

Treat this as a conversion defect first:

1. **Five identical 5/5 ratings, first names only, no dates, no source.** That is the recognisable
   shape of fake social proof. A skeptical buyer who spots it discounts _every other claim on the
   page_ — including the honest trust facts. Fabricated proof converts worse than no proof.
2. **The verification link fails.** `Testimonials.tsx` sends "לצפייה בכל הביקורות ב-Google" to
   `SITE.social.googleReviews`, which is a `google.com/search?q=…` **query URL** (`lib/site.ts`), not
   a Google Business Profile review link. The one visitor most likely to convert — the one who checks —
   lands on a SERP and finds nothing matching. That is the worst possible outcome of a trust module.
   And `SITE.social.facebook` / `.instagram` are empty strings, so there is no external profile to
   cross-check either.
3. **It is a false-advertising exposure** under Israeli consumer-protection law, on a site that also
   publishes `/legal/terms/` and an accessibility statement.

One thing is currently right: the fake ratings are **not** in the structured-data graph. None of the
seven builders in `lib/structured-data.ts` emits `aggregateRating` or `Review`, and CI fails the build
if either appears in `out/`. **Never add one until the reviews are real.** Laundering invented ratings
into JSON-LD turns a site-copy problem into a search-spam violation.

Action: escalate to the owner. Real reviews and a real GBP link — or removing or labelling the block
until they exist — are the owner's decision (CLAUDE.md golden rule 2, business-facts §C). Do not add
urgency copy, counters, countdowns or "X לקוחות החודש" to compensate — pressure without proof makes
the page worse.

## Friction inventory

Four visible fields, only two required (`name`, `phone`) — appropriately lean. Two notes:

- The message textarea defaults to `rows={4}`, which is real vertical cost on mobile, where the
  bottom 64px (`pb-16` on `<main>`) are already reserved for the sticky bar.
- The `compact` prop exists in `LeadForm.tsx` and **is never passed** — the only call site is
  `<LeadForm />` in `LeadCaptureSection.tsx`. Either use it in a tighter placement (a sidebar form on
  the service pages, whose aside today holds an audience card and a CTA card) or delete the dead
  branch.

## Consent — ✅ the privacy link since 2026-11-14

The form ends with «נשתמש בפרטים כדי לטפל בפנייה שלכם, ולא נעביר אותם לצורכי שיווק.» and a «מדיניות
הפרטיות» link to `/legal/privacy/` — an inline statement rather than a friction-adding checkbox. The
link opens a new tab (`target="_blank"`, `rel="noopener noreferrer"`, a screen-reader-only «(נפתח
בלשונית חדשה)»): a same-tab visit would remount the form empty and lose what was typed.

The line restates the privacy page's «מטרת השימוש» and carries no «רק»: the lead goes through
Web3Forms to the business inbox, and the site's GA4 setting may pick up contact details typed into the
form, hashed, for measurement (both disclosed on `/legal/privacy/`). Change the line and that page
together; «רק» may return only if the GA4 setting is switched off (see the comment above the line in
`LeadForm.tsx`).

## Checklist

- [ ] Call and WhatsApp both reachable without scrolling, on mobile **and** desktop.
- [ ] The form's error state keeps its live `tel:` and `wa.me` actions (`form-error-call`, `form-error-whatsapp`).
- [ ] Phone validation accepts `+972`, landlines and punctuation; the value is normalised before sending.
- [ ] `lib/validation.ts` stays the single source of phone truth, imported by `LeadForm` — no second regex in a component.
- [ ] Focus moves to the first invalid field on submit.
- [ ] Every lead carries its originating `page` (and city where applicable).
- [ ] `/contact/thank-you/` stays `noindex` and out of the sitemap, says when we reply (the hours, the 24/7 line — no response time), and offers call and WhatsApp.
- [ ] Every `tel:`/`wa.me` anchor carries a `data-cta` ending `-call`/`-whatsapp` (data-tracking-infrastructure §2); the `#lead-form` buttons get one too.
- [ ] `trackEvent` still fires only on confirmed success — never on submit, never on the honeypot path.
- [ ] The consent line links `/legal/privacy/` in a new tab and says nothing that page does not.
- [ ] No trust signal on the page that cannot be verified — `TRUST_FACTS` only, `BRANDS` as brands we install, no `aggregateRating` in JSON-LD.
- [ ] `npm run preflight && npm run lint && npm run typecheck` pass before the change is called done.
