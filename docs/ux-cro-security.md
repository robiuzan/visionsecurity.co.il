# UX, conversion and security

Navigation, the conversion funnel, form doctrine, and the security posture of a static export behind
Cloudflare Pages. Three subjects in one file because on this site they share a surface: **the lead
form is simultaneously the primary conversion target and the only attack surface.**

`conversion-cro`, `web-security-headers` and `security-auditor` work against this file.

---

# Part A — Conversion

## 1. The conversion hierarchy

Fixed, in this order. Every page respects it:

1. **Phone call** — `tel:` on `055-6601006`. Highest intent, highest close rate, zero friction on
   mobile.
2. **WhatsApp** — `wa.me` with a pre-filled Hebrew message. The Israeli default for low-commitment
   contact. Do not treat it as a fallback; for a large share of users it is the preferred channel.
3. **Lead form** — Web3Forms POST → `/contact/thank-you/`. Slowest, but it leaves the request in
   writing, in a fixed shape, and it works outside business hours for a non-urgent request (so does
   WhatsApp). An emergency goes to the 24/7 line on the same number (business-facts §K).

**Design implication:** the phone number is never more than one interaction away, on any page, at any
scroll position, on any device. That is a hard rule, not a target.

## 2. The funnel per template

| Template              | Entry intent     | Above the fold                                     | Mid-page                         | Exit                               |
| --------------------- | ---------------- | -------------------------------------------------- | -------------------------------- | ---------------------------------- |
| Homepage              | orienting        | H1 + call + WhatsApp                               | services grid, solutions, trust  | lead form                          |
| Service               | evaluating       | H1 + answer block + call                           | scope, process, FAQ, sidebar CTA | lead form + related services       |
| Solution              | self-identifying | H1 + answer block + call                           | fit, typical spec, sidebar CTA   | lead form + services               |
| City                  | proximity        | H1 + local substance + call                        | services here, local FAQ         | lead form                          |
| Guide                 | researching      | H1 + answer block, **soft CTA only**               | body, tables, in-copy links      | one contextual service link + form |
| Pricing               | budgeting        | H1 + answer block + "survey first" framing         | cost drivers per service         | call CTA — highest intent point    |
| `/construction/`      | B2B evaluating   | H1 + the differentiator, **professional register** | process, scope, proof            | call + form                        |
| `/contact/`           | converting       | phone + WhatsApp + hours **above** the form        | form                             | —                                  |
| `/contact/thank-you/` | converted        | confirm + set expectation + call/WhatsApp escape   | —                                | noindex                            |

**The guide row is the one people get wrong.** A rung-1 researcher hit with "חייגו עכשיו" at the top
bounces, and the bounce teaches Google the page does not answer the query. One well-placed contextual
link into the relevant service converts better and ranks better.

## 3. The CTA contract

- **Every page carries at least one call CTA above the fold.** No exceptions.
- **Every page carries a WhatsApp CTA reachable without scrolling to the footer.** `StickyContact`
  serves both breakpoints: the two-up bottom bar below `lg`, and — since 2026-08-30 — a floating
  56px button on `lg` and up, positioned `end-6 bottom-6` (bottom-left under RTL) so it clears the
  content column. Before that, desktop had **no persistent WhatsApp affordance at all**; the only
  ones were in the footer and the lead section, both a scroll away. Verify after any chrome change:

  ```bash
  echo "$(grep -rl 'data-cta="desktop-whatsapp"' out --include=index.html | wc -l) / $(find out -name index.html | wc -l)"
  ```

- **Every `tel:` and `wa.me` link carries a `data-cta` attribute.** No exceptions — an untagged CTA
  is an unmeasurable one. See [data-tracking-infrastructure.md](data-tracking-infrastructure.md) §2
  for the naming contract.
- **Button copy states the outcome, not the mechanism.** "קבלו הצעת מחיר" beats "שלח". "דברו איתנו
  בוואטסאפ" beats "וואטסאפ".
- **One primary CTA per viewport.** Two competing primaries is zero primaries.
- Phone numbers render inside `dir="ltr"` islands. Always.

## 4. Form doctrine

Current implementation is `components/forms/LeadForm.tsx`. The design decisions in it are deliberate
and documented here so they survive refactors:

### Field policy

**Four fields. Name and phone required; service and message optional.** Every additional required
field costs conversions. Email is deliberately **not** collected — the business calls back, and
asking for an unused field is pure friction.

### Validation

- **One validator, in `lib/validation.ts`.** Never re-declare a phone regex in a component. This
  already went wrong once: a fix applied to a second copy was a silent no-op.
- The pattern accepts **mobile, landline, VoIP and `+972` forms**. Mobile-only rejects office
  landlines — which is exactly how יזמים and קבלנים submit, i.e. the highest-value leads on the site.
- Validate on submit, not on keystroke. Errors are Hebrew, specific, and name the fix.
- `noValidate` on the form so our Hebrew messages replace the browser's English ones.
- Errors wire `aria-invalid` + `aria-describedby` + `role="alert"`.

### The failure path — the rule most sites break

**A failed submit must never dead-end.** At the moment of peak intent, a generic "שגיאה" loses the
lead permanently. The error state renders **call and WhatsApp escape hatches** (`form-error-call`,
`form-error-whatsapp`), with the WhatsApp message pre-filled to explain what happened.

Related: in production, a missing Web3Forms access key **surfaces an error**. It must never simulate
success — a fake success is a silently lost lead, which is worse than a visible failure. The
simulate-and-redirect path is gated to `NODE_ENV !== "production"`.

### Confirmation

Redirect to `/contact/thank-you/` — a real route, so GTM gets a countable pageview. The page is
`noindex`, sets an expectation for callback timing, and offers call/WhatsApp. `trackEvent` fires
**only on a confirmed send** — not on the honeypot path, not on the dev simulation.

## 5. Navigation and IA

- **Every silo hub is reachable from the navbar.** `NAV_LINKS` is the source of truth. A route absent
  from chrome is an orphan regardless of how good it is.
- Services dropdown is composed from `data/services.ts` — never hand-listed.
- Footer carries the full service list, service areas, legal, and NAP. It is the site's safety net
  for link-graph coverage.
- Breadcrumbs on every nested route, matching `BreadcrumbList` JSON-LD exactly.
- **Maximum three clicks from the homepage to any page.** Currently satisfied.
- Related-content blocks are **relevance-ordered, never array-ordered**.

## 6. Friction inventory

Recheck these whenever a template changes:

- [ ] Phone reachable in ≤1 interaction at any scroll position, any device.
- [ ] Nothing between the user and a CTA that is not load-bearing (no interstitials, no popups, no
      cookie wall over the fold).
      **One exception — owner decision 2026-10-11, fleet live-kit** (CLAUDE.md §14): a single
      seasonal card, a native `<dialog>` on the 3locksmiths pilot's rules — never on a search
      landing; on the 2nd page view, or after 20 s and a scroll; at most once per 14 days; never on
      the calm pages (`/contact/thank-you/`, `/legal/*`, the 404 page), on `/contact/` or the
      construction pages; never over the open mobile menu; on a phone — and up to 1023px, where
      the sticky bar still shows — a bottom sheet that stops above the sticky bar.
      It carries call and WhatsApp itself, so it never stands between the user and a CTA.
      **Its hours — owner decision 2026-10-12, fleet-wide** (fleet wording sign-off page): it may
      open at any hour the calendar allows — never on Shabbat, chag or a memorial day — so also
      outside this business's hours (business-facts §A): weekday evenings, Friday afternoon and
      Saturday night. Its WhatsApp button works then, and the phone answers emergencies 24/7
      (business-facts §K); for anything else it may not be answered.
- [ ] Form is visible without horizontal scroll at 320px.
- [ ] No CTA whose destination is ambiguous.
- [ ] Hours visible where a user decides whether to call now.
- [ ] Price expectation set before the form asks for details (`/pricing/` exists for this).
- [ ] Sticky bar never covers content — `<main>` carries `pb-16 lg:pb-0` to reserve its height.

---

# Part B — Security

## 7. What the platform allows

`next.config.mjs` sets `output: "export"`. That forbids `headers()`, `redirects()`, `rewrites()`,
middleware, API routes, ISR and server actions.

**Therefore every response header comes from `public/_headers`, applied by Cloudflare Pages at the
edge.** If a security task appears to need a Next.js API, the answer is at the edge, not in Next.

## 8. Headers — what ships and what the zone adds

`public/_headers` today (2026-11-14, its comments left out):

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: geolocation=(), microphone=(), camera=()
  Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' 'sha256-…' …   (§9)

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

/images/*
  Cache-Control: public, max-age=2592000

https://visionsecurity.pages.dev/*
  X-Robots-Tag: noindex

https://:version.visionsecurity.pages.dev/*
  X-Robots-Tag: noindex
```

The two host-scoped rules (2026-11-14) keep the production alias `visionsecurity.pages.dev` and
each deploy's own `<hash>.visionsecurity.pages.dev` host out of search. They match on the hostname,
so the apex and `www` never receive them. After a deploy, check all three on the wire:

```bash
curl -sSI https://visionsecurity.pages.dev/        | grep -i x-robots-tag   # noindex
curl -sSI https://<hash>.visionsecurity.pages.dev/ | grep -i x-robots-tag   # noindex — wrangler prints the <hash> URL
curl -sSI https://visionsecurity.co.il/            | grep -i x-robots-tag   # nothing — if it shows, roll back from out.prev/
```

**HSTS is present on the live site but is not in this file** — it comes from the Cloudflare zone
(`max-age=15552000`). This is the standing lesson:

> **Never report a header missing because it is absent from `_headers`. Verify on the wire.**
>
> ```bash
> curl -sSI https://visionsecurity.co.il/ | sort
> ```

## 9. CSP — the plan

**A CSP ships as `Content-Security-Policy-Report-Only` since 2026-08-30** (`public/_headers`;
backlog §12.1), with three hashed inline scripts: the GTM bootstrap and the live kit's `#live-calm`
and `#live-head` (since 2026-10-11, see the note below). Report-Only blocks nothing, and with no
report collector its violations show only in the browser console. Enforcing it needs an owner
decision first (the same note). The plan started from an unusually tractable case:

- **Our own inline scripts are few and known**: the GTM bootstrap from `gtmHeadSnippet()`, and since
  2026-10-11 the two live-kit scripts, each hashed. The plan's premise of "exactly one inline
  script" was never true of the export: Next adds its own (the note below).
- Page images are same-origin WebP under `/images/` (CLAUDE.md §15); `img-src 'self'` covers them.
- Exactly **one form POST target**: `https://api.web3forms.com/submit`.

### Rollout, in order

1. **Ship `Content-Security-Policy-Report-Only` first.** Never enforce a first-draft CSP on a
   production lead-gen site — a mistake takes the form offline silently.
2. Collect reports for a full traffic cycle including a real GTM container load.
3. Only then promote to `Content-Security-Policy`.

### The starting policy

```
default-src 'self';
script-src 'self' 'sha256-<GTM-BOOTSTRAP-HASH>' https://www.googletagmanager.com;
style-src 'self' 'unsafe-inline';
img-src 'self' data: https://www.googletagmanager.com https://imgquarry.com;
font-src 'self';
connect-src 'self' https://api.web3forms.com https://www.google-analytics.com https://*.analytics.google.com;
form-action 'self' https://api.web3forms.com;
frame-src https://www.googletagmanager.com;
frame-ancestors 'self';
base-uri 'self';
object-src 'none';
upgrade-insecure-requests;
```

The policy that ships (`public/_headers`, 2026-11-14) is this draft with three changes: `script-src`
carries all three hashes; `connect-src` adds `https://www.googletagmanager.com` and
`https://imgquarry.com` (the live kit's status read); and it has **no** `upgrade-insecure-requests`,
because every asset is same-origin HTTPS and the zone sets HSTS. The file, not this draft, is the
source of truth.

**Three traps in that policy, each of which has broken a site before:**

1. **The GTM hash changes whenever the container id changes**, because the id is inside the inline
   snippet. A stale hash silently blocks all analytics. Recompute and re-verify on every id change.
2. **`script-src` cannot be locked down beyond this** while GTM can inject arbitrary tags. A container
   with a Custom HTML tag will violate any tighter policy. This is a real cost of using GTM and it is
   the owner's trade-off to make.
3. **`style-src 'unsafe-inline'` is required, and framer-motion was never the reason.** This file
   previously claimed removing framer-motion would remove the concession. **That was wrong**, and it
   was checked when framer-motion actually came out on 2026-08-30: the export still carried **362
   elements with a `style` attribute**, from four independent sources (the fourth,
   `BeforeAfterSlider`, left with `/projects/` on 2026-11-02). Re-measured 2026-11-14 over the 49
   pages: **501 elements, from four sources** — the page images add none:

   | Source                                              | Occurrences | What                             |
   | --------------------------------------------------- | ----------- | -------------------------------- |
   | `EmailOff`                                          | 196         | `display:contents` (a `<span>`)  |
   | the live-kit wrappers in `components/live/Live.tsx` | 99          | `display:contents` (a `<div>`)   |
   | `Reveal`                                            | 157         | `transition-delay`               |
   | GTM `<noscript>` iframe                             | 49          | `display:none;visibility:hidden` |

   Verify before assuming any refactor removes it:

   ```bash
   grep -rho 'style="[^"]*"' out --include=index.html | sort | uniq -c | sort -rn | head
   ```

   If the concession is ever genuinely worth removing, `style-src-attr 'unsafe-inline'` with a
   hashed `style-src` is the narrower form — it permits attributes while still governing `<style>`
   elements.

> **2026-10-11 — the fleet live-kit (CLAUDE.md §14).** Two more inline scripts ship in every
> page's `<head>`: `#live-calm` and `#live-head`. Their hashes change with every register edit (a
> new updates-strip item moves `#live-calm`), so `scripts/csp-live-hashes.mjs` writes them into
> `public/_headers` in `prebuild` — after the GTM hash, which the CI step reads first — and checks
> the built pages in `postbuild`. `connect-src` gains `https://imgquarry.com`: `/assets/live.js`
> reads the fleet status switch there.
>
> **Found while doing it:** "exactly one inline script" above was never true of the export. Next's
> App Router writes several inline `self.__next_f.push(…)` scripts into every page (7–11 here: the
> RSC payload, different on every route), and the Report-Only policy flags them today. Enforcing the policy as
> written would block hydration on every page — enforcement needs an owner decision first.

## 10. Form security

- **The Web3Forms access key is public by design.** It is a delivery routing token, not a secret. It
  lives in the manifest, is shipped to the browser, and that is correct. Do not "fix" it.
- **No real secret is ever `NEXT_PUBLIC_*`**, and none is committed. Verified.
- **Honeypot (`bot_trap`)** — hidden from humans, tempting for bots. On a hit, redirect exactly as a
  real send does so the two are indistinguishable client-side, and fire **no** conversion event.
  The trap must be `aria-hidden` **and** `tabindex="-1"`, or a screen-reader user fills it and is
  silently rejected (backlog §11.4).
- Rate limiting and spam scoring are **Web3Forms' responsibility** — there is no server here.
- `rel="noopener noreferrer"` on every `target="_blank"`. The site's own links satisfy it
  (2026-11-14). The live kit's two WhatsApp links, `topbar-whatsapp` and `popup-whatsapp`, on every
  page, carry `rel="noopener"` only. That markup is byte-locked kit output (`lib/live/render.mjs`,
  CLAUDE.md §14), so the fix belongs upstream in the fleet kit. Meanwhile `Referrer-Policy` (§11)
  limits what they send to the origin.

## 11. Privacy and PII

- **No PII in `dataLayer`. Ever.** Not name, not phone, not email, not free text. This is the hardest
  rule in [data-tracking-infrastructure.md](data-tracking-infrastructure.md) and it is a security rule
  as much as a privacy one — `dataLayer` is readable by every tag in the container.
- Lead data transits to Web3Forms over TLS and lands in `info@visionsecurity.co.il`. Retention is
  therefore the mailbox's retention. The privacy policy must describe this accurately. It does
  since 2026-11-14: `/legal/privacy/` names Web3Forms and the inbox, and says leads are kept in that
  mailbox (no period is set).
- GA4's own user-provided-data detection can read contact details from the form, outside
  `dataLayer`. It is the owner's GA4 setting — see
  [data-tracking-infrastructure.md](data-tracking-infrastructure.md) §8.
- `Referrer-Policy: strict-origin-when-cross-origin` prevents leaking page paths to third parties.
- `Permissions-Policy` denies geolocation, microphone and camera. **Note this interacts with
  personalization** — any geolocation feature would require amending it, which is a deliberate
  decision, not an incidental one (see
  [mobile-ux-and-personalization.md](mobile-ux-and-personalization.md) §7).

## 12. Owner-only, zone-level

Document the exact toggle; never assume it was done:

- **Email Address Obfuscation must stay OFF.** It rewrites `mailto:` into a
  `/cdn-cgi/l/email-protection#…` URL that 404s. `components/ui/EmailOff.tsx` is belt-and-braces, not
  a substitute.
- AI crawler policy, Scrape Shield, cache rules, WAF, HSTS preload — all zone settings.
- `wrangler.jsonc` declared a Workers static-assets config until 2026-08-30. It now declares
  `pages_build_output_dir`, so a stray bare `wrangler deploy` refuses and points at
  `wrangler pages deploy` instead of taking the site off Pages. The end of `DEPLOYMENT.md`'s
  "Deploy" section (the Workers token permissions and the `workers/scripts` sanity check) is still
  Workers-era and contradicts its own Pages framing. Do not follow that part.

## 13. Acceptance checklist

- [ ] Headers verified **on the wire**, not read from `_headers`.
- [ ] CSP shipped `Report-Only` before enforcement; GTM hash matches the live container id.
- [ ] `gtm.js?id=…` returns **200** for the current container id.
- [ ] Form: one validator, landlines accepted, failure path offers call + WhatsApp.
- [ ] No production path simulates a successful send.
- [ ] Honeypot hidden from AT and from tab order.
- [ ] No PII in `dataLayer`; no secret in `NEXT_PUBLIC_*`.
- [ ] Every `tel:`/`wa.me` carries `data-cta`.
- [ ] Sticky bar height reserved; no CTA obscured at 320px.
