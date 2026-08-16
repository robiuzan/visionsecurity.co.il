---
name: tracking-analytics
description: Measurement on this site — the fleet-shared GTM container and why there is no per-site GA4 id, how the snippet is injected from the manifest and stays inert without one, the rule that a snippet in the HTML proves nothing, lead/call/WhatsApp event tracking through data-cta attributes and the service- and city-page CTAs that carry none, and the hard ban on PII in dataLayer. Use when wiring or auditing analytics. Triggers: "analytics", "GTM", "GA4", "conversion tracking", "track the form", "dataLayer", "אנליטיקס", "why aren't leads showing in analytics", "event tracking".
---

# Tracking & analytics

## The container is shared across the fleet

`GTM-KWGGH438` is **not this site's own container** — it is the shared Israeli-services container.
Per-site GA4 routing happens _inside_ GTM via a RegEx Table variable on `{{Page Hostname}}`. See
`Israeli services sites/docs/gtm-setup.md`.

Consequences that trip people up:

- **There is no per-site GA4 measurement id in this repo, and there should not be one.** Do not add a
  `NEXT_PUBLIC_GA_ID`. Do not install `@next/third-parties`. Routing is a container concern.
- A tag change here affects every site on the container. Container edits are a fleet operation, not a
  per-site one.
- A hostname missing from the RegEx Table means this site's traffic lands nowhere, with no error
  anywhere on the site itself.

## How it is injected

`app/layout.tsx` uses the kit's helpers, driven entirely by the manifest:

```ts
const gtmHead = gtmHeadSnippet(manifest.analytics?.gtmId);
const gtmNoScript = gtmNoScriptSrc(manifest.analytics?.gtmId);
```

Both render **nothing** when `analytics.gtmId` is absent, so a site without a container ships no dead
snippet. The `<noscript>` iframe renders first in `<body>`; the inline bootstrap follows via
`dangerouslySetInnerHTML`.

The id comes from `site.config.json`, which syncs from the roster. **Never hardcode a container id in
a component** — change it in `roster/sites/visionsecurity.json` and re-sync.

That inline script is also the reason a CSP here needs a hash or nonce. See `/web-security-headers`.

## The hard rule: a snippet in the HTML proves nothing

A container id can be well-formed, present in the built HTML, and completely non-existent. Two
fabricated ids once cost this fleet 18 days of zero analytics across every site. **Whenever the id
changes, assert the container actually resolves:**

```bash
curl -o /dev/null -w '%{http_code}\n' "https://www.googletagmanager.com/gtm.js?id=GTM-KWGGH438"   # expect 200
curl -sS https://visionsecurity.co.il/ | grep -o 'GTM-[A-Z0-9]*' | sort -u                        # expect the same id
```

Verify against the **live site**, not the local build — a stale deploy is silent, serving an old build
at HTTP 200 with no error anywhere.

## Event tracking

Conversions on this site, in priority order: **phone call → WhatsApp → lead form.**

CTAs are marked with a `data-cta` attribute that GTM binds to (e.g. `data-cta="hero-call"` in
`components/sections/Hero.tsx`). Coverage is **thin and concentrated in site chrome**: only **9**
attributes exist — `header-call` (×2), `hero-call`, `sticky-call`, `sticky-whatsapp`, `footer-call`,
`footer-whatsapp`, `contact-call`, `contact-whatsapp` — against **23** `TEL_HREF` / `whatsappUrl()`
call sites. Every service-page and city-page CTA fires nothing and is invisible in reporting. Audit
before adding:

```bash
grep -rn 'data-cta=' app components | wc -l
grep -rn 'TEL_HREF\|whatsappUrl(' app components | wc -l
```

Naming convention: `{surface}-{action}` — `hero-call`, `sticky-whatsapp`, `contact-form-submit`,
`service-cctv-call`. Keep it stable; renaming breaks historical reporting silently.

For programmatic events use the kit's `trackEvent` rather than pushing to `dataLayer` by hand.

**The lead form needs an explicit success event.** `components/forms/LeadForm.tsx` POSTs to Web3Forms
and stays on the page — there is no thank-you URL, so there is no pageview to count as a conversion.
Without a fired event, form submissions are invisible. Note also that with **no** access key the form
_simulates_ success, which would report conversions that never reached anyone.

## Never put PII in dataLayer

No name, phone, email, address or free-text message. Not hashed, not truncated. Push the fact of the
conversion and non-identifying context (which form, which service, which page) and nothing else. This
is a GDPR/Israeli-privacy exposure and a Google Analytics terms violation.

The same applies to the page path: this site has no query-string PII today — keep it that way.

## Checklist

- [ ] Container id comes from the manifest, never hardcoded.
- [ ] `gtm.js?id=…` returns **200**.
- [ ] The live site serves the expected id.
- [ ] New CTAs carry a `data-cta` following the naming convention.
- [ ] Form success fires an event (there is no thank-you page).
- [ ] No PII in any `dataLayer` push.
- [ ] Container-side changes coordinated at the fleet level, not assumed.
