---
name: tracking-analytics
description: Measurement on this site — the fleet-shared GTM container and why no code here reads a per-site GA4 id, what the container runs on this hostname, how the snippet is injected from the manifest and stays inert without one, the rule that a snippet in the HTML proves nothing, call/WhatsApp click tracking through data-cta attributes (every tel:/wa.me anchor tagged; the -call/-whatsapp suffix the container counts), the lead_submit event and the /contact/thank-you/ pageview, and the hard ban on PII in dataLayer — plus the owner's GA4 user-provided-data setting that sits outside it. Use when wiring or auditing analytics. Triggers: "analytics", "GTM", "GA4", "conversion tracking", "track the form", "dataLayer", "אנליטיקס", "why aren't leads showing in analytics", "event tracking".
---

# Tracking & analytics

## The container is shared across the fleet

`GTM-KWGGH438` is **not this site's own container** — it is the shared Israeli-services container.
Per-site GA4 routing happens _inside_ GTM via a RegEx Table variable on `{{Page Hostname}}`. See
`Israeli services sites/docs/gtm-setup.md`.

**What it runs on this hostname** (container version 12, read 2026-11-14): Google Analytics 4 only —
property `G-N8HTL9H943` through the hostname lookup, with the config tag, `cta_click`,
`contact_click` (a `data-cta` ending `-call` or `-whatsapp`, the thank-you labels excluded), the lead
events and the live-kit surface events. No ads tag, no other pixel, no Custom HTML tag. The shared
popup trigger's hostname condition already matches this site.

Consequences that trip people up:

- **No code here reads a per-site GA4 measurement id, and none should** — `analytics.ga4MeasurementId`
  is `null` in the manifest, and in the code the property id appears only in a comment in
  `app/legal/privacy/page.tsx`, the page that discloses its settings. Do not add a `NEXT_PUBLIC_GA_ID`.
  Do not install `@next/third-parties`. Routing is a container concern.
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

That inline script is also the reason the CSP here carries a hash: the Report-Only policy in
`public/_headers` lists the bootstrap's hash, and CI fails when it goes stale. See
`/web-security-headers`.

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
`components/sections/Hero.tsx`). **Coverage is complete:** every `tel:` and `wa.me` anchor in the
export carries one (2026-11-14: 584 anchors, 64 labels, from 30 `data-cta` sites in source — the
page-scoped ones are template literals such as `` `service-${slug}-call` ``, `` `city-${slug}-call` ``,
`` `solution-${slug}-sidebar-call` `` and `` `guide-${slug}-call` ``). The last untagged ones — the 404
call button and the three legal pages' phone links — became `notfound-call` and `legal-call` on
2026-11-14. Audit the built pages, not the source, after any template change:

```bash
node -e '
const fs = require("fs"), path = require("path");
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : e.name === "index.html" ? [path.join(d, e.name)] : []);
let all = 0; const bad = [];
for (const f of walk("out"))
  for (const a of fs.readFileSync(f, "utf8").match(/<a\b[^>]*>/g) ?? [])
    if (/href="(tel:|https:\/\/wa\.me)/.test(a)) { all++; if (!/data-cta=/.test(a)) bad.push(f); }
console.log(`${all - bad.length}/${all} tel:/wa.me anchors tagged`, [...new Set(bad)]);
'
```

Naming convention: the contract in `docs/data-tracking-infrastructure.md` §2 — `{context}-{channel}`
(`hero-call`, `sticky-whatsapp`), `{template}-{slug}-{channel}` (`service-cctv-call`), states
(`form-error-call`, `thankyou-whatsapp`) and the fixed live-kit labels (`topbar-whatsapp`,
`popup-call`). **A `tel:` label must end in `-call` and a `wa.me` label in `-whatsapp`:** the
container counts a contact click only on that suffix. The hero's emergency button was
`hero-emergency` and counted nothing until it became `hero-emergency-call` (2026-11-14). Keep labels
stable; renaming breaks historical reporting silently.

For programmatic events use the kit's `trackEvent` rather than pushing to `dataLayer` by hand.

**The lead form fires an explicit success event.** `components/forms/LeadForm.tsx` POSTs to
Web3Forms and, only on a confirmed send, fires `trackEvent("lead_submit", { form: "lead" })` and
redirects to `/contact/thank-you/` (noindex, out of the sitemap) — a pageview GTM can count too. Count
one of the two as the conversion, not both (`docs/data-tracking-infrastructure.md` §3). The honeypot
path gets the same redirect and no event. With **no** access key the form simulates success only in
local dev (`NODE_ENV !== "production"`); in production a missing key shows an error, so no phantom
conversion is reported.

## Never put PII in dataLayer

No name, phone, email, address or free-text message. Not hashed, not truncated. Push the fact of the
conversion and non-identifying context (which form, which service, which page) and nothing else. This
is a GDPR/Israeli-privacy exposure and a Google Analytics terms violation.

The same applies to the page path: this site has no query-string PII today — keep it that way.

**One setting outside the code sits uneasily with this rule.** The GA4 property `G-N8HTL9H943` has
user-provided data collection with automatic detection switched on (email, phone, address; read
2026-11-14), so GA4 may detect contact details typed into the form and receive them hashed.
`/legal/privacy/` discloses it, and the form's consent line is worded around it (no «רק»). It is the
owner's GA4 setting, recommended off (GA4 Admin → Data collection and modification → Data collection
→ User-provided data collection). If it is switched off, the privacy paragraph and its «ובצורה מגובבת
גם למדידה» clause go in the same commit — the comment in `app/legal/privacy/page.tsx` says what to
change. It never licenses a PII push from this code.

## Checklist

- [ ] Container id comes from the manifest, never hardcoded.
- [ ] `gtm.js?id=…` returns **200**.
- [ ] The live site serves the expected id.
- [ ] Every new `tel:`/`wa.me` anchor carries a `data-cta` ending `-call`/`-whatsapp`, per the naming contract; the out/ scan above prints every anchor tagged.
- [ ] Form success fires `lead_submit` (confirmed sends only) and lands on `/contact/thank-you/`.
- [ ] No PII in any `dataLayer` push.
- [ ] Container-side changes coordinated at the fleet level, not assumed.
