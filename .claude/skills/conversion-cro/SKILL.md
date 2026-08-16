---
name: conversion-cro
description: Lead conversion for Vision Security — the call → WhatsApp → form priority order, the mobile-only sticky bar and the desktop WhatsApp hole, the Web3Forms lead form's dead-end failure path, the phone regex that rejects landlines and +972, missing data-cta coverage on 11 CTAs, the BRANDS trust row, "שקט נפשי" outcome framing, and the five fabricated testimonials treated as a conversion problem. Triggers: "improve conversions", "CRO pass", "לא מגיעות פניות", "the form isn't working", "form validation", "thank you page", "add click-to-call", "why aren't leads tracked", "trust signals", "המלצות".
---

# Conversion

Three actions, in priority order: **phone call to 055-6601006 → WhatsApp → lead form.** A security
buyer wants to talk to a person before someone drills into their walls; the form is the fallback for
after-hours and for the "I'm still comparing" visitor.

The chrome is largely right. The failures are concentrated in the form's unhappy path, in measurement,
and in one trust asset that is actively working against you.

## What already works — do not regress it

- `StickyContact.tsx:7` is `fixed inset-x-0 bottom-0 z-40`, a 50/50 call/WhatsApp grid, `lg:hidden`,
  with the matching spacer at `app/layout.tsx:88` (`<main className="flex-1 pb-16 lg:pb-0">`) so it
  never covers the footer. `z-40` sits under the `z-50` navbar — correct.
- `LeadCaptureSection` renders on **all 11 page files**, so every one of the 28 routes ends in a form
  plus phone, WhatsApp, email, coverage and hours (`LeadCaptureSection.tsx:23-91`).
- `trackEvent("lead_submit")` fires only on a **confirmed** Web3Forms success (`LeadForm.tsx:93-97`) —
  not on the honeypot early-return, not on the local-dev simulation. Keep that exactly as it is.
- A missing access key in **production** surfaces an error instead of faking success
  (`LeadForm.tsx:67-76`). Silent fake-success would have hidden a total lead outage.
- Per-field errors already wire `aria-invalid` + `aria-describedby` + `role="alert"`
  (`LeadForm.tsx:164-173`, `:188-197`). The honeypot is visually hidden and `tabIndex={-1}`
  (`LeadForm.tsx:230-237`).
- The accent CTA is navy-on-cyan at ≈6.4:1, documented at `components/ui/Button.tsx:16-17`. White on
  `#06B6D4` would fail AA. Do not "brighten" the CTA into an unreadable one.

## Gap 1 — the form's failure path is a dead end

The single highest-value fix on this page.

All three failure branches (`LeadForm.tsx:74`, `:101`, `:105`) render the same string:

> `"אירעה שגיאה בשליחה. נסו שוב או חייגו אלינו ישירות."`

It _tells_ the visitor to call and gives them **nothing to tap**. No `tel:` link, no `wa.me` link. At
the exact moment of peak intent — they typed their name and number and pressed send — the site hands
them a paragraph.

Fix: on `status === "error"` with a submit failure (not a validation failure), render the two live
actions inside the error block — a `TEL_HREF` button and a `whatsappUrl()` button pre-filled with what
they already typed:

```ts
whatsappUrl(`שלום, ניסיתי לשלוח טופס באתר. שמי ${name}, ${service || "מערכות אבטחה"}.`);
```

`whatsappUrl()` (`lib/site.ts:54-56`) already accepts a custom text argument and nothing in the repo
passes one — every existing call uses `WHATSAPP_DEFAULT_TEXT`. This is the case it was built for.
Tag both with `data-cta="formfail-call"` / `data-cta="formfail-whatsapp"`.

## Gap 2 — the phone regex rejects real customers

`LeadForm.tsx:19` — `const ISRAELI_MOBILE = /^05\d-?\d{7}$/;` — and `LeadForm.tsx:47` strips only
whitespace before testing.

| Input             | Result     | Real?                                                                               |
| ----------------- | ---------- | ----------------------------------------------------------------------------------- |
| `050-1234567`     | pass       | yes                                                                                 |
| `0501234567`      | pass       | yes                                                                                 |
| `+972-50-1234567` | **reject** | yes — anyone with a contact saved in E.164                                          |
| `972501234567`    | **reject** | yes                                                                                 |
| `03-1234567`      | **reject** | yes — an office landline, and this business sells to **יזמים, קבלנים ומנהלי עבודה** |
| `(050) 123-4567`  | **reject** | yes                                                                                 |

The flagship service (`data/services.ts:9-14`) targets developers and contractors. Rejecting business
landlines rejects the highest-value lead type on the site.

Fix: normalise before validating — strip everything but digits and a leading `+`, convert `+972`/`972`
to a leading `0`, then accept `^0(5\d|[23489]|7\d)\d{7}$`. Send the normalised value, not the raw
string.

**Also delete or wire up `lib/validation.ts`.** It exports `validateLead` and `isHoneypotTripped` with
a _different, looser_ regex at `lib/validation.ts:4` (`^0\d{1,2}-?\d{7}$`, which does accept
landlines) — and **nothing in the repo imports it**. Two sources of truth for phone validity, one of
them dead. Move the normaliser into `lib/validation.ts`, import it in `LeadForm`, delete the inline
copy.

## Gap 3 — no focus management on invalid submit

`LeadForm.tsx:55-59` sets the error state and returns. The messages render, but focus stays on the
submit button. A keyboard or screen-reader user gets a live-region announcement and no idea where to
go. Move focus to the first invalid input.

## Gap 4 — the lead arrives with no page context

The POST body (`LeadForm.tsx:81-89`) sends `name`, `phone`, `service`, `message` and a subject of
`פנייה חדשה מהאתר — ${name}`. The `service` select is **optional** and defaults to empty
(`LeadForm.tsx:204-206`).

So a lead submitted from `/services/access-control/` or `/service-areas/herzliya/` or `/construction/`
arrives indistinguishable from one submitted from `/`. There are 17 pages with distinct intent and the
inbox sees none of it.

Fix — two hidden fields, zero added friction:

- `page` — `usePathname()` (the component is already `"use client"`).
- `city` — either derived from the route on the ten city pages, or an optional select. `LeadPayload`
  (`lib/types.ts:54-61`) has no `city` today; adding it also gives the ten city pages a reason to exist
  beyond templated copy.

Bonus: default the `service` select from the route on `/services/[slug]/` and `/construction/` so it
arrives pre-answered instead of blank.

## Gap 5 — no thank-you URL

Success is an inline state swap (`LeadForm.tsx:109-133`). There is no `/thank-you/` route (verified:
nothing matching under `app/`). Consequences:

- No URL-based conversion for Google Ads or GA4 — only the `lead_submit` dataLayer event.
- No place to put the next step, the response-time promise, or a second-touch WhatsApp button.
- The "שליחת פנייה נוספת" reset button (`LeadForm.tsx:121-130`) is the _only_ thing on screen after a
  win — a strange primary action for someone who just converted.

Add `/thank-you/` as a real static route: state what happens next and when (weekday hours are
`א׳–ה׳ 08:00–18:00`, Friday `08:00–13:00` — `lib/site.ts:36-39`), offer WhatsApp as the immediate
second touch, and `noindex` it via `buildMetadata({ noindex: true })` (`lib/seo.ts`) — the pattern is
already used for unknown slugs at `app/services/[slug]/page.tsx:31`.

## Gap 6 — WhatsApp is invisible on desktop

`whatsappUrl()` appears in exactly three places: `StickyContact.tsx:17` (`lg:hidden`),
`Footer.tsx:54`, and `LeadCaptureSection.tsx:39`. On desktop that leaves **zero WhatsApp affordance
above the fold anywhere on the site** — the navbar carries only the phone pill (`Navbar.tsx:94-100`)
and the hero carries call + `#lead-form` (`Hero.tsx:52-58`).

Fix: add a WhatsApp action beside the header phone pill at `lg`, or a third hero button. WhatsApp is
the lowest-commitment of the three actions and the natural choice for an evening desktop researcher
who doesn't want to phone a stranger.

## Gap 7 — `data-cta` coverage

GTM click triggers read `data-cta`. The convention already in use is `{location}-{action}`:
`header-call`, `footer-call`, `footer-whatsapp`, `sticky-call`, `sticky-whatsapp`, `hero-call`,
`contact-call`, `contact-whatsapp`. Match those strings exactly — the container is fleet-shared
(GTM-KWGGH438), so a novel name silently records nothing.

Nine attributes exist. These CTAs are untracked:

| Missing                               | Where                                                          |
| ------------------------------------- | -------------------------------------------------------------- |
| Flagship page hero call               | `app/construction/page.tsx:64`                                 |
| Service page hero call + sidebar call | `app/services/[slug]/page.tsx:58`, `:129`                      |
| City page hero call                   | `app/service-areas/[city]/page.tsx:54`                         |
| 404 call                              | `app/not-found.tsx:20`                                         |
| Every `#lead-form` scroll CTA         | `Hero.tsx:56`, `construction:68`, `services/[slug]:62`, `:133` |
| Footer + contact-block email          | `Footer.tsx:44`, `LeadCaptureSection.tsx:56`                   |

`ButtonLink` spreads `...rest` onto both the `Link` and `<a>` branches
(`components/ui/Button.tsx:41,47,54`), so `data-cta` passes straight through — already proven at
`Hero.tsx:52`. There is no reason for any of these to be missing.

Name the scroll CTAs by destination intent, e.g. `hero-quote`, `service-quote`, `construction-quote` —
they are a distinct funnel step from a call and should be countable separately.

## Trust signals — what is honest here

Vision Security has one genuinely strong, verifiable trust asset and one that is a liability.

**Use these.** `BRANDS` (`lib/site.ts:61`) — Hikvision, Dahua, Provision-ISR, Risco, Ajax, Pima,
Commax — renders twice: the homepage trust row (`TrustBar.tsx:32-40`) and the footer chips
(`Footer.tsx:120-128`). These are names an Israeli buyer recognises and can check. Authorised-installer
status for recognised brands is the strongest non-review proof a security installer has. Consider
surfacing the row on the service detail pages too, where the buying decision actually happens.

The four pillars at `TrustBar.tsx:5-10` are also defensible: founded 2014, so "מעל 10 שנות ניסיון" is
true; "טכנאים מוסמכים למתח נמוך" and "ליווי אישי בפיקוח בעל החברה" are process claims the owner can
stand behind. `Hero.tsx:7-11` repeats three of them — good repetition, not filler.

**Frame on outcome, not hardware.** CLAUDE.md mandates "שקט נפשי", and the copy already lands it:
`Hero.tsx:46` ("שקט נפשי מלא"), `LeadCaptureSection.tsx:16` ("מוכנים לשקט נפשי אמיתי?"),
`Testimonials.tsx:17`. Keep CTA copy in that register — "לתיאום שיחת תכנון"
(`app/construction/page.tsx:69`) converts better here than "קבלו מחיר" because the flagship sale is a
consultation, not a transaction. Avoid fear-mongering entirely; CLAUDE.md bans it and it reads as
cheap in this category.

## The fabricated testimonials are a CRO problem, not only a compliance one

`data/testimonials.ts:8-39` ships **five invented testimonials** — יוסי, מיכל, דני, רונן, שירה — each
`rating: 5`, under the comment `TODO(client): replace with real, verified Google reviews`. They render
live on the homepage (`app/page.tsx:30`) and they are the **entire body** of `/reviews/`
(`app/reviews/page.tsx:39`).

Treat this as a conversion defect first:

1. **Five identical 5/5 ratings, first names only, no dates, no source.** That is the recognisable
   shape of fake social proof. A skeptical buyer who spots it discounts _every other claim on the
   page_ — including the honest brand row. Fabricated proof converts worse than no proof.
2. **The verification link fails.** `Testimonials.tsx:40-48` sends "לצפייה בכל הביקורות ב-Google" to
   `SITE.social.googleReviews`, which is a `google.com/search?q=…` **query URL** (`lib/site.ts:45-46`),
   not a Google Business Profile review link. The one visitor most likely to convert — the one who
   checks — lands on a SERP and finds nothing matching. That is the worst possible outcome of a trust
   module. And `SITE.social.facebook` / `.instagram` are empty strings (`lib/site.ts:43-44`), so there
   is no external profile to cross-check either.
3. **It is a false-advertising exposure** under Israeli consumer-protection law, on a site that also
   publishes `/legal/terms/` and an accessibility statement.

One thing is currently right: the fake ratings are **not** in the structured-data graph.
`lib/structured-data.ts` exports only `localBusinessJsonLd`, `serviceJsonLd`, `faqPageJsonLd` and
`breadcrumbJsonLd` — no `aggregateRating`, no `Review`. **Never add one until the reviews are real.**
Laundering invented ratings into JSON-LD turns a site-copy problem into a search-spam violation.

Action: escalate to the owner for real reviews and a real GBP link. Until they arrive, either remove
the block or label it unambiguously. Do not add urgency copy, counters, countdowns or "X לקוחות
החודש" to compensate — pressure without proof makes the page worse.

## Friction inventory

Four visible fields, only two required (`name`, `phone`) — appropriately lean. Two notes:

- The message textarea defaults to `rows={4}` (`LeadForm.tsx:224`), which is real vertical cost on
  mobile where the sticky bar already eats 64px.
- The `compact` prop exists (`LeadForm.tsx:28`, `:145`, `:224`) and **is never passed** — the only
  call site is `<LeadForm />` at `LeadCaptureSection.tsx:96`. Either use it in a tighter placement
  (a sidebar form on the service pages, where the aside at `app/services/[slug]/page.tsx:113-139` is
  currently just two CTA cards) or delete the dead branch.

## Consent

`LeadForm.tsx:267-269` states "הפרטים שלכם נשמרים אצלנו בלבד ומשמשים ליצירת קשר בנוגע לפנייה." —
good, and correctly an inline statement rather than a friction-adding checkbox. But `/legal/privacy/`
exists and the form never links to it. Add the link to that same sentence.

## Checklist

- [ ] Call and WhatsApp both reachable without scrolling, on mobile **and** desktop.
- [ ] The form's error state renders live `tel:` and `wa.me` actions, pre-filled from what was typed.
- [ ] Phone validation accepts `+972`, landlines and punctuation; the value is normalised before sending.
- [ ] `lib/validation.ts` is the single source of phone truth, imported by `LeadForm` — or deleted.
- [ ] Focus moves to the first invalid field on submit.
- [ ] Every lead carries its originating `page` (and city where applicable).
- [ ] `/thank-you/` exists, is `noindex`, states the response time, and offers WhatsApp.
- [ ] Every CTA carries a `data-cta` following `{location}-{action}`.
- [ ] `trackEvent` still fires only on confirmed success — never on submit, never on the honeypot path.
- [ ] Consent line links to `/legal/privacy/`.
- [ ] No trust signal on the page that cannot be verified — and no `aggregateRating` in JSON-LD.
- [ ] `npm run preflight && npm run lint && npm run typecheck` pass before the change is called done.
