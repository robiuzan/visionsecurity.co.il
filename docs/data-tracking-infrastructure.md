# Data and tracking infrastructure

Measurement for a static export with no backend. What exists, the event contract, the PII line, and an
honest assessment of server-side tagging and CRM integration for a business at this scale.

`/tracking-analytics` carries the operational playbook. This file is the architecture and the rules.

---

## 1. What exists today

| Piece               | State                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------ |
| GTM container       | `GTM-KWGGH438` — **fleet-shared across all sites**, from `manifest.analytics.gtmId`                          |
| Loader              | `gtmHeadSnippet()` / `gtmNoScriptSrc()` in `app/layout.tsx`; **inert (renders nothing) when the id is null** |
| Per-site GA4 id     | **none in the manifest** (`ga4MeasurementId: null`) — the container maps this hostname to `G-N8HTL9H943`     |
| Event push          | `trackEvent()` from `@ishub/site-kit/analytics` — safe no-op without `dataLayer`                             |
| Click tracking      | `data-cta` attributes, read by GTM triggers — **zero JS shipped for them**                                   |
| Conversion page     | `/contact/thank-you/` — a real route, `noindex`, giving GTM a countable pageview                             |
| Form delivery       | Web3Forms → `info@visionsecurity.co.il`                                                                      |
| Server-side tagging | none                                                                                                         |
| CRM                 | none — the inbox **is** the CRM                                                                              |

### The fleet container, and why there is no GA4 id here

One container serves every site in the fleet. Per-site GA4 routing lives in a **RegEx Table variable
keyed on `{{Page Hostname}}`** inside the container. That is why the manifest carries no GA4
measurement id, and adding one here is the wrong fix. (The id appears in this repo only as a
reference, in docs and code comments — never as configuration.)

**What the container runs here — version 12, read from `gtm.js?id=GTM-KWGGH438` on 2026-11-14.** On
`visionsecurity.co.il` it runs Google Analytics 4 and nothing else. The RegEx Table maps the hostname
to `G-N8HTL9H943`, and the tags are the Google tag (config), `cta_click`, `contact_click`, the lead
events and the surface events (§3). There is no ads tag, no pixel and no Custom HTML tag. The
container is shared by the fleet and edited outside this repo, so read it again before relying on
this list.

> **A snippet in the HTML proves nothing.** Whenever the container id changes, assert the container
> actually exists:
>
> ```bash
> curl -sS -o /dev/null -w '%{http_code}\n' "https://www.googletagmanager.com/gtm.js?id=GTM-KWGGH438"
> ```
>
> Expect **200**. A fabricated or mistyped id renders a perfectly normal-looking `<script>` tag and
> collects nothing. That failure mode once cost this fleet 18 days of silent data loss.

---

## 2. The `data-cta` convention

The substrate for all click tracking. A GTM trigger listens for clicks on `[data-cta]` and reads the
attribute as the event label — **no per-CTA JavaScript, no listener in React, no bundle cost.**

### Naming contract

```
{context}-{channel}              chrome:      header-call, hero-call, hero-emergency-call, sticky-whatsapp, footer-call
{template}-{slug}-{channel}      page-scoped: service-cctv-call, city-ramat-gan-call
{template}-{slug}-{position}-{channel}        service-cctv-sidebar-call
{state}-{channel}                states:      form-error-call, thankyou-whatsapp, notfound-call
{surface}-{channel}              live-kit:    topbar-call, topbar-whatsapp, topbar-link,
                                              popup-call, popup-whatsapp, popup-link, update-link
```

One-page labels take the same shape: `pricing-call`, `construction-call`, and `legal-call` (the
three `/legal/` pages).

The live-kit values (CLAUDE.md §14) are fixed by the fleet kit — identical on every fleet site, so
one GTM setup reads them all. The `-call` / `-whatsapp` suffixes are what the container counts as a
contact, on every surface (§3). A label without one is never counted as a contact: until 2026-11-14
the hero's 24/7 button was `hero-emergency`, which the container recorded only as a `cta_click`.

Lowercase, hyphen-separated, English. **The slug is the route slug** — never a translated or
prettified variant, so the label joins cleanly to the page path in analysis.

### Current coverage — measured 2026-08-26

| Measure                             | Value                                              |
| ----------------------------------- | -------------------------------------------------- |
| `data-cta` occurrences in source    | 21 (some are template literals expanded per route) |
| Unique labels emitted across `out/` | **50**                                             |
| Total tagged anchors across `out/`  | **334**                                            |
| `tel:` anchors carrying `data-cta`  | **100%**                                           |
| `wa.me` anchors carrying `data-cta` | **100%**                                           |

**Re-measured 2026-11-14** over every `out/**/index.html` (49 pages), with the command under "The
rule" below:

| Measure                                  | Value                                                                                                                                           |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `data-cta` sites in source               | 30                                                                                                                                              |
| Unique labels across `out/`              | **74**: 64 on `tel:`/`wa.me` anchors, plus `hero-quote`, the six `hero-service-*` and the live kit's `topbar-link`, `popup-link`, `update-link` |
| `tel:` anchors carrying `data-cta`       | **293 / 293**                                                                                                                                   |
| `wa.me` anchors carrying `data-cta`      | **291 / 291**                                                                                                                                   |
| `tel:`/`wa.me` labels without the suffix | **0**                                                                                                                                           |

The 2026-08-26 "100%" missed four links: the 404 page's call button and the inline phone links of
the three `/legal/` pages. Since 2026-11-14 they carry `notfound-call` and `legal-call`.

Coverage is complete. The one thing to know about the shape of it: **56 of the 64 labels on
`tel:`/`wa.me` anchors are `-call`** (45 of 50 on 2026-08-26). Page-scoped WhatsApp labels do not
exist — every WhatsApp CTA comes from chrome or a site-wide surface: `sticky-whatsapp`,
`desktop-whatsapp`, `hero-whatsapp`, `footer-whatsapp`, `contact-whatsapp`, `thankyou-whatsapp`,
`form-error-whatsapp` (on a failed send only) and the live kit's `topbar-whatsapp` and
`popup-whatsapp`.

That is a reasonable design, not a defect: **attribute WhatsApp clicks to a page using the GA4
`page_path` dimension, not the label.** Do not "fix" it by minting per-page WhatsApp labels — you
would double the label space to recover a dimension GA4 already has.

### The rule

> **Every `tel:` and `wa.me` anchor carries a `data-cta`. No exceptions.**

An untagged CTA is an unmeasurable one, and a CTA nobody can measure is one nobody can defend in a
budget conversation. Verify after any template change — over **every** page, because one page proves
nothing about the 404 or the legal pages, which is exactly where untagged links hid until
2026-11-14. The command exits non-zero on an untagged anchor, or on a label without the `-call` /
`-whatsapp` suffix the container counts:

```bash
node -e "
const fs=require('fs'),path=require('path'),files=[];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);
  if(e.isDirectory())walk(p);else if(e.name==='index.html')files.push(p);}})('out');
const anchors=files.flatMap(f=>(fs.readFileSync(f,'utf8').match(/<a\b[^>]*>/g)||[])
  .filter(a=>/href=\"(tel:|https:\/\/wa\.me\/)/.test(a))
  .map(a=>[f,(a.match(/data-cta=\"([^\"]+)\"/)||[])[1]]));
const bad=anchors.filter(([,l])=>/-(call|whatsapp)$/.test(l||'')===false);
console.log((anchors.length-bad.length)+'/'+anchors.length+' tel:/wa.me anchors tagged -call/-whatsapp, '+files.length+' pages');
for(const [f,l] of bad)console.log('  '+f+': '+(l||'no data-cta'));
process.exitCode=bad.length?1:0;
"
```

Today it prints `584/584 tel:/wa.me anchors tagged -call/-whatsapp, 49 pages`.

---

## 3. The event taxonomy

Fixed vocabulary. Adding an event means adding it here first.

| Event             | Fires when                                                        | Source                           | Conversion          |
| ----------------- | ----------------------------------------------------------------- | -------------------------------- | ------------------- |
| `cta_click`       | any `[data-cta]` clicked                                          | GTM trigger                      | no                  |
| `call_click`      | a `tel:` link clicked                                             | GTM, `data-cta` ends `-call`     | **yes**             |
| `whatsapp_click`  | a `wa.me` link clicked                                            | GTM, `data-cta` ends `-whatsapp` | **yes**             |
| `lead_submit`     | **confirmed** Web3Forms success                                   | `trackEvent()` in `LeadForm`     | **yes**             |
| `form_error`      | submit failed after validation passed                             | to be added                      | no                  |
| `page_view`       | every route, incl. `/contact/thank-you/`                          | GTM                              | thank-you = **yes** |
| `surface_view`    | the seasonal card opens                                           | `/assets/live.js` → `dataLayer`  | no                  |
| `surface_dismiss` | the card closes (button, backdrop, Esc, a link, or its line ends) | `/assets/live.js` → `dataLayer`  | no                  |

**What container v12 sends for these (read 2026-11-14).** `cta_click` fires as above, with the label
as `cta_id`. `call_click` and `whatsapp_click` are **not** separate events there. One
`contact_click` covers both: it fires when the closest `[data-cta]` ends in `-call` or `-whatsapp`
and does not contain `thankyou`. So a click on the thank-you page's own buttons, made after the lead
is already counted, stays a plain `cta_click`. The channel is the suffix of `cta_id`. Lead events are
forwarded under their `dataLayer` names; the fleet tag accepts `lead_submit`, `lead_submit_failed`,
`lead_submit_blocked`, `lead_fallback` and `form_error`, and this site pushes only `lead_submit`.
Bringing this table's two names and the container's one together is a fleet-container edit, so it
is the owner's call.

`surface_view` / `surface_dismiss` (fleet live-kit, 2026-10-11) carry `surface: "dialog"`, the
line's id as `variant` and, on dismiss, `method` — never anything about the visitor. The GTM
trigger that forwards them, `CE - popup events (3locksmiths)`, was scoped to 3locksmiths.co.il when
the kit shipped.

**Owner decision 2026-10-12 (fleet wording sign-off page): ONE shared trigger for the whole
fleet** — its hostname condition widened to match every fleet site, this one included, rather than
a trigger per site. That edit is made: checked on the wire 2026-11-01 (CLAUDE.md §14), and in
container v12 on 2026-11-14 the trigger's hostname pattern lists `visionsecurity`. The events carry
no `site` parameter and need none here: they reach this site's GA4 property through the
`{{Page Hostname}}` lookup like every other event (§1). Per the kit README, the GA4 property also
needs the custom dimensions `surface`, `variant`, `method` and `cta_id`.

### `lead_submit` — the three things it deliberately does not do

Documented so a future refactor does not "simplify" them away:

1. **It does not fire on the honeypot path.** A bot hitting `bot_trap` gets the same redirect a human
   gets — indistinguishable client-side — and **no event**. Firing here would pollute conversions with
   bot traffic.
2. **It does not fire on the local-dev simulation.** That path is gated to
   `NODE_ENV !== "production"`.
3. **It fires only on a confirmed `success: true` from the API**, not on optimistic submit. An event
   on a send that failed is a phantom conversion, and phantom conversions are worse than missing ones
   — they get optimised toward.

### Double-counting

`lead_submit` **and** the `/contact/thank-you/` pageview both mark the same conversion. Pick **one** as
the GA4 conversion event, in the container. Marking both inflates every downstream number by 2×.
Recommended: use `lead_submit` (it carries context) and keep the thank-you pageview as the
cross-check.

---

## 4. The `dataLayer` contract

### The hard rule

> **No PII in `dataLayer`. Ever.**
>
> Not name. Not phone. Not email. Not the free-text message. Not a hash of any of them.

`dataLayer` is readable by **every tag in the container**, including third-party tags added later by
someone who never read this file. Pushing a phone number there ships it to every vendor the container
touches. This is a security rule as much as a privacy one
([ux-cro-security.md](ux-cro-security.md) §11).

### Allowed shape

```ts
trackEvent("lead_submit", {
  form: "lead", // which form
  service: "cctv", // the SLUG, never the Hebrew title the user picked
  page_type: "service", // service | city | solution | guide | pricing | home | contact
});
```

```ts
// ❌ NEVER
trackEvent("lead_submit", { name, phone, message, email });
```

Note `service` uses the **slug**, not `service.title`. The title is user-selected Hebrew free-ish text;
the slug is a closed vocabulary that joins to the route.

### Verify before every deploy

```bash
grep -rn "trackEvent(" app components lib
```

Read every call site. Confirm no argument can contain user input.

---

## 5. GA4 configuration

Inside the container, not in this repo.

**Conversions:** `lead_submit`, `call_click`, `whatsapp_click`. In container v12 the last two arrive
as one `contact_click` (§3).

**Custom dimensions** (event-scoped): `cta_label`, `page_type`, `service`. A GA4 dimension reads an
event parameter, and container v12 sends these parameters: `cta_id` (the label), `form`, `reason`,
`field`, `surface`, `variant` and `method`. It sends no `page_type` or `service`, because
`lead_submit` pushes only `{ form: "lead" }` (2026-11-14).

**Reports worth building:**

- Conversions by `page_type` → which template earns leads. Settles roadmap arguments.
- Conversions by landing page → which city and service pages pay for themselves.
- Channel split (call vs WhatsApp vs form) by device → validates the mobile-first bet in
  [mobile-ux-and-personalization.md](mobile-ux-and-personalization.md).
- `cta_label` frequency → which placements work; retire the ones that never fire.

**Link Google Search Console to GA4.** For a site this size, GSC query data is the more actionable
half of the picture.

**Retention: set data retention to 14 months** (the maximum). The default of 2 months makes
year-over-year analysis impossible and cannot be applied retroactively.

---

## 6. Server-side tagging — the honest assessment

**Recommendation: not yet. Revisit above ~500 sessions/month or when a paid-ads budget starts.**

### What it would buy

- Resilience to ad blockers and ITP/tracking-prevention (a meaningful share of Israeli traffic).
- Fewer third-party requests in the browser — a real Core Web Vitals win.
- One controlled egress point for data, instead of N vendor tags.

### What it costs

- A server: sGTM on Cloud Run (~$40–120/month) or a Cloudflare Worker (cheaper, more custom work).
- Ongoing maintenance of infrastructure this project otherwise does not have. **The site is a static
  export precisely so that there is no server to operate.**
- A first-party tagging subdomain, and DNS work.

### The proportionality argument

This site's third-party load today is **one tag origin**, `googletagmanager.com` running GA4 only
(§1), plus the live kit's one status read (§9), and its conversions are phone calls. Server-side
tagging solves a data-loss problem that mainly matters when you are optimising paid spend. **Fix the
measurement gaps that cost nothing first** — GA4 conversions configured correctly, data retention at
14 months, GSC linked — and revisit this when there is spend to protect.

### If it is ever built

Cloudflare Worker at `https://t.visionsecurity.co.il`, because the site is already on Cloudflare and
the Worker is a fraction of sGTM's cost. It receives events, forwards to GA4 Measurement Protocol,
and **enforces the PII rule at the boundary** — strip any unexpected field rather than trusting the
client. Requires updating `connect-src` in the CSP.

---

## 7. CRM integration

### Today

**The inbox is the CRM.** Web3Forms → `info@visionsecurity.co.il`. No pipeline, no attribution beyond
what GA4 sees, no closed loop between a lead and a job won.

That is genuinely adequate at current volume, and it is worth saying so rather than proposing a
Salesforce integration for a business fielding a handful of leads a week.

### The real gap

**No connection between a lead and its outcome.** GA4 knows a form was submitted. It does not know
whether it became a ₪12,000 installation or a wrong number. Which means the site can optimise for
_lead count_ but not for _lead value_ — and those diverge sharply here: one flagship construction
lead outweighs many camera enquiries.

### The lightweight closed loop — do this before any CRM

1. Generate a **non-PII lead reference** client-side (`VS-{yyyymmdd}-{random}`).
2. Include it in the Web3Forms payload **and** in the `lead_submit` event. It contains no personal
   data, so it may live in `dataLayer`.
3. The owner records the reference against the outcome — a spreadsheet is fine.
4. Periodically join outcomes back to GA4 by reference.

This yields cost-per-_won-job_ by landing page, which is the number that should drive the roadmap. It
needs one extra field and a spreadsheet.

### If a real CRM arrives

Web3Forms supports webhooks. Route to the CRM **server-side from the CRM's endpoint**, never by
adding a second client-side POST — that would put lead PII into a second browser request and into
whatever tag reads it. The browser posts once, to Web3Forms, and nowhere else.

---

## 8. Consent and privacy

**Israeli law (חוק הגנת הפרטיות) is the governing regime, and the audience is Israeli.** GDPR does not
strictly apply, but the site should behave as if it broadly does — it is cheap and it is the direction
of travel.

Current posture (2026-11-14):

- **Analytics is not anonymous for anyone who types into the lead form.** The GA4 property this
  host reports to, `G-N8HTL9H943`, has user-provided data collection with **automatic detection
  on**, for email, phone and address (its gtag config, read 2026-11-14). So the Google tag may
  detect the phone number typed into the lead form and send it to Google hashed. That happens
  outside `dataLayer`, so §4 cannot stop it. `/legal/privacy/` discloses it. It is the owner's GA4
  setting, not this repo's. **Recommendation: switch it off** (GA4 Admin → Data collection and
  modification → Data collection → User-provided data collection). That is the setting that fits
  this file's no-PII doctrine. True either way: no PII in `dataLayer` (§4), no user id, and Google
  signals is off.
- Lead data is collected with obvious purpose — the user is asking to be called back.
- The privacy policy must accurately describe: what the form collects, that it transits Web3Forms,
  where it is delivered, and how long it is kept. **Retention is the mailbox's retention** — say so
  rather than inventing a policy nobody enforces. It does since 2026-11-14. `/legal/privacy/` names
  Web3Forms and the inbox, says leads are kept in that mailbox (no period is set), and names Google
  Analytics loaded through Google Tag Manager, cookies and browser local storage (the live kit), and
  the GA4 detection above.
- The form's inline notice («נשתמש בפרטים כדי לטפל בפנייה שלכם, ולא נעביר אותם לצורכי שיווק.», with
  a «מדיניות הפרטיות» link) must remain **true**. It restates the privacy page's «מטרת השימוש»
  paragraph, so the two change together, along with that page's GA4 paragraph. If the GA4 setting
  is switched off, the GA4 paragraph and the «ובצורה מגובבת גם למדידה» clause under «מטרת השימוש»
  go in the same commit, and «רק» may then return to both. If a CRM or a webhook is ever added, the
  notice changes in the same commit too.

**If a consent banner is ever added:** implement **Google Consent Mode v2** in the container, not a
homegrown blocker. Default `analytics_storage` to `denied`, update on consent. And weigh it honestly —
a banner over the fold is a measurable conversion cost. The current tracking is light (GA4 only on
this host, no ads tag, no pixel), though not anonymous while the GA4 setting above is on, so the
trade may not be worth it. That is a decision for the owner with legal advice, not a default to
adopt.

---

## 9. Performance budget for tags

**Exactly one third-party origin at load: `www.googletagmanager.com`.** That is the budget
([performance-guidelines.md](performance-guidelines.md) §10).

> **One addition, 2026-10-11 — fleet live-kit (CLAUDE.md §14):** after first paint,
> `/assets/live.js` makes one small GET to `https://imgquarry.com/status/fleet.json` (the fleet
> status switch; revalidated, 1.5 s timeout, fails closed). It sends no cookie and no page data
> (the owner's own media host sees only what any request carries), and it is not a tag — but it is
> a second origin at load, and `connect-src` lists it.

> **Every tag added in the container is a performance decision taken outside this repo.** It appears
> in no diff, breaks no budget check, and passes every gate here. A chat widget or a heatmap tool
> added in GTM can cost more than every optimisation in this repo combined.

Rules for whoever administers the container:

- No Custom HTML tag without measuring its impact on INP and LCP.
- No synchronous third-party script, ever.
- No session-recording or heatmap tool on a permanent basis — sample, then remove.
- Adding a tag that introduces a new origin requires a CSP `connect-src`/`script-src` update. **The
  CSP will block it otherwise, silently, and the tag will appear to be "not working".** Today the
  policy is Report-Only ([ux-cro-security.md](ux-cro-security.md) §9), so it only logs a console
  violation. The update is still required, or enforcement later breaks the tag.

---

## 10. Verification protocol

Before any deploy that touches analytics:

- [ ] `gtm.js?id=<current-id>` returns **200**.
- [ ] `grep -rn "trackEvent(" app components lib` — every call reviewed, no PII possible.
- [ ] `data-cta` coverage 100% on `tel:`/`wa.me` anchors (§2 command).
- [ ] GTM Preview: click a `tel:` link, a `wa.me` link, submit the form — confirm `call_click`,
      `whatsapp_click`, `lead_submit` fire **once each**. In container v12 the first two arrive as
      one `contact_click` each (§3).
- [ ] Submit with the honeypot filled — confirm **no** `lead_submit`.
- [ ] GA4 Realtime shows the events with correct labels.
- [ ] Exactly one conversion event marked for the form (not both `lead_submit` and the thank-you
      pageview).
- [ ] Third-party origin count unchanged.
