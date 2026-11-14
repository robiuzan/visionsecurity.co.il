---
name: web-security-headers
description: Security headers and posture for this static export on Cloudflare Pages — public/_headers as the only route to headers under output:"export", the four security headers, the Report-Only CSP and the pages.dev noindex rules shipped today versus what the zone adds on top, a hash-based CSP that survives the inline GTM snippet and the Web3Forms POST, verifying on the live response instead of the file, and which knobs are zone-level and therefore the owner's. Use when adding headers, planning a CSP, or auditing security. Triggers: "security headers", "CSP", "HSTS", "_headers", "clickjacking", "is the form safe", "האם האתר מאובטח", "security audit".
---

# Security headers & posture

`next.config.mjs:9` sets `output: "export"`. That removes Next's `headers()`, `redirects()`,
`rewrites()`, middleware and API routes from the toolbox entirely. **`public/_headers` is the only
route to headers on this site** — Cloudflare Pages reads it natively and copies it into the served
build. It is also the only route the credentials allow: per `DEPLOYMENT.md:30-32`, the fleet API token
lacks Transform Rules / Rulesets scope, so the dashboard rules path is closed.

## What `public/_headers` says today

Five rule blocks (2026-11-14). Read the file itself for the exact values; its comments, including
the CSP notes at the end, are required reading before you change it:

```
/*                                            X-Content-Type-Options, Referrer-Policy,
                                              X-Frame-Options, Permissions-Policy,
                                              Content-Security-Policy-Report-Only
/_next/static/*                               Cache-Control: public, max-age=31536000, immutable
/images/*                                     Cache-Control: public, max-age=2592000 (30 days)
https://visionsecurity.pages.dev/*            X-Robots-Tag: noindex
https://:version.visionsecurity.pages.dev/*   X-Robots-Tag: noindex
```

Four security headers, a Report-Only CSP (since 2026-08-30), two cache rules (the `/images/*` one
since 2026-11-02, CLAUDE.md §15) and two host-scoped noindex rules (2026-11-14, below). The last line
of the file holds the two live-kit script hashes; `scripts/csp-live-hashes.mjs` keeps it in step with
the policy — never edit those hashes by hand.

## What the live response actually returns

Verified against production on 2026-11-14, not inferred from the file:

| Header                                | Live value                                         | Source                             |
| ------------------------------------- | -------------------------------------------------- | ---------------------------------- |
| `X-Content-Type-Options`              | `nosniff`                                          | `_headers`                         |
| `Referrer-Policy`                     | `strict-origin-when-cross-origin`                  | `_headers`                         |
| `X-Frame-Options`                     | `SAMEORIGIN`                                       | `_headers`                         |
| `Permissions-Policy`                  | `geolocation=(), microphone=(), camera=()`         | `_headers`                         |
| `Content-Security-Policy-Report-Only` | the hash-based policy (below)                      | `_headers`                         |
| `Content-Security-Policy`             | **absent** — enforcing is not switched on yet      | —                                  |
| `Strict-Transport-Security`           | `max-age=15552000`                                 | **the zone — not this repo**       |
| `Cache-Control` (HTML)                | `public, max-age=0, must-revalidate`               | Pages default                      |
| `Cache-Control` (`/_next/static/*`)   | `public, max-age=31536000, immutable`              | `_headers`                         |
| `Cache-Control` (`/images/*`)         | `public, max-age=2592000`                          | `_headers`                         |
| `Access-Control-Allow-Origin`         | `*` on HTML                                        | Pages default — looser than needed |
| `X-Robots-Tag`                        | none on the apex (correct); see the pages.dev rule | `_headers`, host-scoped            |

**The HSTS surprise is the whole lesson of this skill.** `_headers` contains no HSTS line, yet the
live response carries one: 180 days, **no `includeSubDomains`, no `preload`**, set at the Cloudflare
zone. Anyone auditing the repo alone would report "no HSTS" and be wrong; anyone adding HSTS to
`_headers` would risk a second, conflicting value on the same response. Always check the wire:

```bash
curl -sSI https://visionsecurity.co.il/ | grep -iE 'strict-transport|content-security|x-frame|permissions|referrer|access-control'
curl -sSI https://visionsecurity.co.il/_next/static/chunks/webpack-*.js | grep -i cache-control
```

To lengthen `max-age`, add `includeSubDomains`, or submit for preload — **that is a zone setting and
the owner's call**, not a repo edit. Preload in particular is close to irreversible: the apex and every
subdomain must stay HTTPS indefinitely.

## The pages.dev hosts — noindex, host-scoped

The production alias `visionsecurity.pages.dev` serves this same build (measured 2026-11-14: 200,
byte-identical pages, no `X-Robots-Tag`), and every wrangler upload also gets its own
`<hash>.visionsecurity.pages.dev` host. Each is a second public, indexable copy of the site, and a
canonical is a hint, not a directive. Two host-scoped rules — the two the Cloudflare Pages headers
docs give for `*.pages.dev` and `*.*.pages.dev` — send `X-Robots-Tag: noindex` there. Both match on
the hostname, and a host placeholder never spans a dot, so `:version` matches one label in front of
`visionsecurity.pages.dev` and nothing else: the apex and `www` never receive either rule. They take
effect with the next deploy. Verify on the wire afterwards (the same lines are in
`/deploy-vision-security`):

```bash
curl -sSI https://visionsecurity.pages.dev/        | grep -i x-robots-tag   # expect noindex
curl -sSI https://<hash>.visionsecurity.pages.dev/ | grep -i x-robots-tag   # expect noindex
curl -sSI https://visionsecurity.co.il/            | grep -i x-robots-tag   # expect nothing
```

wrangler prints the deployment's `<hash>` URL at the end of the deploy. If the apex ever shows the
header, roll back from `out.prev/` at once.

## CSP — the surface here is unusually small

Before writing a policy, note how little this site actually loads. Verified by grep across `app/` and
`components/`:

- **Page images are same-origin.** Since 2026-11-02 content images are local `/images/*.webp`
  (CLAUDE.md §15), covered by `img-src 'self'`, cached 30 days by `public/_headers`. No `next/image`.
- **Fonts are self-hosted.** `lib/fonts.ts` uses `next/font/google`, which downloads Rubik and Heebo
  at build time and serves them from the origin. `font-src 'self'` is sufficient; no `fonts.gstatic.com`.
- **One third-party script:** GTM (`GTM-KWGGH438`), via `gtmHeadSnippet` / `gtmNoScriptSrc` from
  `@ishub/site-kit/analytics`, rendered at `app/layout.tsx:90` (the inline `gtm-init` bootstrap) and
  `app/layout.tsx:79-89` (the `<noscript>` iframe). The live kit (CLAUDE.md §14) adds two inline
  head scripts and the same-origin `/assets/live.js`; both inline scripts are hashed in the policy.
- **One outbound POST:** `https://api.web3forms.com/submit` (`components/forms/LeadForm.tsx:20,83`).
- **One external media host:** `imgquarry.com` — the share card, as the `og:image` URL
  (`ogImageMeta(manifest.images)`, `app/layout.tsx:42`) and as the JSON-LD `image` of the business
  node and the guides; a `preconnect` at `app/layout.tsx:74-76`; and, since 2026-10-12, the live
  kit's status read (`https://imgquarry.com/status/fleet.json`), which the page itself fetches — so
  the host is in `connect-src` as well as `img-src`.

That means a real CSP is achievable here without the usual pile of exceptions.

### Report-only first — shipped 2026-08-30

The policy ships as `Content-Security-Policy-Report-Only` in `public/_headers`. It is one line there;
here it is wrapped, with the three hashes elided:

```
default-src 'self';
script-src 'self' 'sha256-<GTM bootstrap>' https://www.googletagmanager.com 'sha256-<live head 1>' 'sha256-<live head 2>';
style-src 'self' 'unsafe-inline';
img-src 'self' data: https://www.googletagmanager.com https://imgquarry.com;
font-src 'self';
connect-src 'self' https://api.web3forms.com https://www.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://imgquarry.com;
form-action 'self' https://api.web3forms.com;
frame-src https://www.googletagmanager.com;
frame-ancestors 'self'; base-uri 'self'; object-src 'none'
```

Each host is load-bearing:

- `www.googletagmanager.com` — the container script, **plus `frame-src`** for the `<noscript>` iframe.
- `api.web3forms.com` — the lead POST, needed in `connect-src` **and** `form-action`. The form uses
  `fetch`, so `connect-src` is the one that actually gates it; `form-action` is belt-and-braces.
- `imgquarry.com` — the media host from `site.config.json` (`images.mediaHost`): the OG card in
  `img-src`, the live kit's status read in `connect-src`.
- `'unsafe-inline'` in `style-src` — Next emits inline styles (including
  `style={{ display: "contents" }}` in `components/ui/EmailOff.tsx`). Removing it is not worth it here.
- `frame-ancestors 'self'` mirrors the existing `X-Frame-Options: SAMEORIGIN` for modern browsers.

### The inline-script problem, and why a hash beats `'unsafe-inline'` here

A static export **cannot mint a per-request nonce**. But unlike a hand-written snippet, the GTM loader
is a deterministic build-time constant: `gtmHeadSnippet(gtmId)` returns a fixed string template with
the id interpolated (`@ishub/site-kit/src/analytics/index.ts:21-32`). Same kit + same `gtmId` = byte
identical script every build. So `'sha256-…'` is viable, and it is strictly better than
`'unsafe-inline'` because it pins _that one_ script.

Compute it from the emitted HTML, not from the source:

```bash
npm run build
# extract the exact text inside <script id="gtm-init">…</script> from out/index.html,
# then hash it with no trailing newline:
printf '%s' "$SNIPPET" | openssl dgst -sha256 -binary | openssl base64
```

The shipped policy already uses `'sha256-…'` in `script-src`, not `'unsafe-inline'`. **Keep it pinned
to the gates**: the hash changes if the kit's snippet changes or if `analytics.gtmId` changes in the
manifest, and a stale hash kills GTM silently once the policy enforces — the pages still look perfect
while every conversion signal disappears. CI's «CSP hash matches the inline GTM script» step fails a
stale GTM hash, and `postbuild` runs `scripts/csp-live-hashes.mjs --check` for the two live-kit
hashes.

### Process

Ship report-only → collect for at least a week of real traffic, including one real form submission and
one GTM-tracked call/WhatsApp click → only then tighten and switch to enforcing. Shipping an enforcing
CSP untested breaks the lead form or analytics with no visible symptom, and on a lead-gen site that is
a revenue bug, not a styling bug.

Status (2026-11-14): report-only since 2026-08-30 and never promoted. There is no report collector
(a static site with no backend), so violations show only in the browser console; the CSP notes in
`public/_headers` list the pages to check by hand.

## `public/_redirects` — the only way to a 301

`public/_redirects` exists since 2026-11-02 and carries one rule: `/projects/` and `/projects` →
`/gallery/` 301 (CLAUDE.md §15). Besides `_headers` and `_redirects`, `public/` holds `assets/` (the
live kit's script), `brand/` (the JSON-LD logo), `icons/`, `images/` and `llms.txt`. All slugs are
English and stable (`construction-guidance`, `cctv`, `alarm-systems`, `intercom`, `access-control`,
`infrastructure`; ten English city slugs; the solution and guide slugs too). Under
`output: "export"` a `_redirects` line is the **only** way to issue a 301 — so if a slug is ever
renamed, adding that line is part of the rename, not a follow-up. Renaming without it drops the URL's
accumulated equity and 404s every external link. The link-graph gate also fails any internal link
left pointing at a redirect source, so update the links in the same commit.

## The lead form

- POSTs to `https://api.web3forms.com/submit` over HTTPS (`LeadForm.tsx:20,83-95`) with a
  **public-by-design** access key: `SITE.formAccessKey`, sourced from `site.config.json` →
  `contact.formAccessKey`, itself synced from the hub roster. It ships in the client bundle. It is not
  a leaked secret; do not report it as one.
- Honeypot field `bot_trap` (`LeadForm.tsx:217-224`), checked first; a filled trap gets the same
  redirect to `/contact/thank-you/` as a real send and fires no conversion event
  (`LeadForm.tsx:44-49`). No client-side rate limiting — acceptable at this volume; Web3Forms applies
  its own.
- **No PII in `dataLayer`.** `trackEvent("lead_submit", { form: "lead" })` (`LeadForm.tsx:102`) fires
  only on a confirmed send — not on the honeypot early return, not on the local-dev simulation — and
  carries no name, phone or message. Keep it that way.
- A missing key used to fake success everywhere; `LeadForm.tsx:69-81` now simulates **only** when
  `NODE_ENV !== "production"` and surfaces a real error otherwise. That is the correct behaviour: a
  silent fake success in production swallows leads.
- **Consent line — the gap closed on 2026-11-14.** Under the submit button the form now says
  «נשתמש בפרטים כדי לטפל בפנייה שלכם, ולא נעביר אותם לצורכי שיווק.» and links «מדיניות הפרטיות»
  (`/legal/privacy/`, `LeadForm.tsx:279-290`), as the footer does (`components/layout/Footer.tsx:178`).
  The link opens a new tab (`target="_blank" rel="noopener noreferrer"`, announced by a visually
  hidden «(נפתח בלשונית חדשה)»), because a same-tab visit remounts the form empty. The line restates
  the privacy page's «מטרת השימוש»: change the two together. It says no «רק» on purpose: the GA4
  property's user-provided-data collection with automatic detection is on — the owner's setting,
  outside this repo — so contact details typed into the form may reach GA4 hashed, for measurement,
  and `/legal/privacy/` discloses that. It is not `dataLayer`, and not something a repo change fixes.

## Secret hygiene

The only key anywhere in the repo is the public Web3Forms one. `.env.production` is committed and
documents why (it is a form id, already inlined into the client JS). Two dead knobs are worth removing
so nobody wires a real secret into a path nothing reads — both verified unreferenced across `app/`,
`components/`, `lib/`, `data/` and `scripts/`:

- `NEXT_PUBLIC_SITE_URL` — nothing reads it; the canonical URL comes from `manifest.url` via
  `lib/site.ts:29`.
- `NEXT_PUBLIC_GA_ID` (in `.env.example` only) — nothing reads it; GA4 routing happens inside the
  shared GTM container.

```bash
npm audit --omit=dev    # runtime - matters
npm audit               # includes dev - usually informational for a static export
```

Report those two separately. A devDependency advisory does not ship to users on a static export.

## The second origin

`wrangler.jsonc` has been a Pages config since 2026-08-30 (`pages_build_output_dir`), so a bare
`npx wrangler deploy` now refuses instead of pushing to Workers. Until then it declared a Workers
static-assets deployment. `DEPLOYMENT.md` records the old `visionsecurity` Worker as still deployed
but unbound. A Workers Custom Domain **outranks** a Pages custom domain, so re-binding that Worker
would re-point the live site at a stale second origin serving old HTML with none of the newer
headers. See `/deploy-vision-security`. The `pages.dev` hosts are the other second origin; the
noindex rules above cover them.

## Checklist

- [ ] Change made in `public/_headers`, then **verified with `curl -sSI` against the live site** after
      the deploy — never from the file.
- [ ] HSTS left to the zone unless the owner explicitly asks for `includeSubDomains` / `preload`.
- [ ] CSP is **report-only**, observed for a full week, including one real form submit and one tracked
      call/WhatsApp click.
- [ ] GTM inline-script hash recomputed whenever the kit or `analytics.gtmId` changes.
- [ ] After a deploy: `X-Robots-Tag: noindex` on `visionsecurity.pages.dev` and on the new
      `<hash>` host, and none on the apex.
- [ ] Lead form links to `/legal/privacy/`.
- [ ] No PII in `dataLayer`.
- [ ] `npm audit --omit=dev` clean or triaged.
- [ ] No second live origin (`wrangler deploy` never run).

## Gotchas

- Never verify a header from the repo. Cloudflare adds (HSTS), merges (`_headers` + Pages defaults)
  and sometimes overrides. The wire is the source of truth.
- A CSP that blocks `googletagmanager.com` silently kills every conversion signal — the pages still
  render perfectly and nobody notices for weeks. This site has already lost three weeks of analytics
  once for an unrelated reason (`DEPLOYMENT.md:96-99`); do not do it a second way.
- `_headers` only takes effect after a deploy. Editing it and checking the live site immediately will
  show the old headers and send you chasing a phantom.
- Zone-level settings — HSTS, Scrape Shield / Email Address Obfuscation, AI crawler policy, cache
  rules — are the **owner's** to change. Document the toggle; never assume it was flipped.
