---
name: web-security-headers
description: Security headers and posture for this static export on Cloudflare Pages — public/_headers as the only route to headers under output:"export", the four headers shipped today versus what the zone adds on top, a hash-based CSP that survives the inline GTM snippet and the Web3Forms POST, verifying on the live response instead of the file, and which knobs are zone-level and therefore the owner's. Use when adding headers, planning a CSP, or auditing security. Triggers: "security headers", "CSP", "HSTS", "_headers", "clickjacking", "is the form safe", "האם האתר מאובטח", "security audit".
---

# Security headers & posture

`next.config.mjs:9` sets `output: "export"`. That removes Next's `headers()`, `redirects()`,
`rewrites()`, middleware and API routes from the toolbox entirely. **`public/_headers` is the only
route to headers on this site** — Cloudflare Pages reads it natively and copies it into the served
build. It is also the only route the credentials allow: per `DEPLOYMENT.md:29-31`, the fleet API token
lacks Transform Rules / Rulesets scope, so the dashboard rules path is closed.

## What `public/_headers` says today — all 11 lines

```
# Cloudflare Pages headers (copied into ./out at build).
# Conservative security headers + long-cache for immutable build assets.

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: geolocation=(), microphone=(), camera=()

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
```

Four security headers and one cache rule. That is the whole file.

## What the live response actually returns

Verified against production, not inferred from the file:

| Header                              | Live value                                 | Source                             |
| ----------------------------------- | ------------------------------------------ | ---------------------------------- |
| `X-Content-Type-Options`            | `nosniff`                                  | `_headers`                         |
| `Referrer-Policy`                   | `strict-origin-when-cross-origin`          | `_headers`                         |
| `X-Frame-Options`                   | `SAMEORIGIN`                               | `_headers`                         |
| `Permissions-Policy`                | `geolocation=(), microphone=(), camera=()` | `_headers`                         |
| `Strict-Transport-Security`         | `max-age=15552000`                         | **the zone — not this repo**       |
| `Cache-Control` (HTML)              | `public, max-age=0, must-revalidate`       | Pages default                      |
| `Cache-Control` (`/_next/static/*`) | `public, max-age=31536000, immutable`      | `_headers`                         |
| `Access-Control-Allow-Origin`       | `*` on HTML                                | Pages default — looser than needed |
| `Content-Security-Policy`           | **absent**                                 | —                                  |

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

## CSP — the surface here is unusually small

Before writing a policy, note how little this site actually loads. Verified by grep across `app/` and
`components/`:

- **Zero `<img>` tags and zero `next/image` imports.** `public/images/` is empty; the only `src=` in
  the entire tree is the GTM `<noscript>` iframe at `app/layout.tsx:72`. `BeforeAfterSlider.tsx` uses
  gradient panels, not photos.
- **Fonts are self-hosted.** `lib/fonts.ts` uses `next/font/google`, which downloads Rubik and Heebo
  at build time and serves them from the origin. `font-src 'self'` is sufficient; no `fonts.gstatic.com`.
- **One third-party script:** GTM (`GTM-KWGGH438`), via `gtmHeadSnippet` / `gtmNoScriptSrc` from
  `@ishub/site-kit/analytics`, rendered at `app/layout.tsx:80` and `app/layout.tsx:70-79`.
- **One outbound POST:** `https://api.web3forms.com/submit` (`components/forms/LeadForm.tsx:17,78`).
- **One external media host:** `imgquarry.com` — referenced only as the `og:image` URL
  (`ogImageMeta(manifest.images)`, `app/layout.tsx:37`) and as a `preconnect` at `app/layout.tsx:64-66`.
  Social crawlers fetch it; the page itself does not.

That means a real CSP is achievable here without the usual pile of exceptions.

### Report-only first

```
/*
  Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com; connect-src 'self' https://api.web3forms.com https://www.google-analytics.com https://*.google-analytics.com https://*.googletagmanager.com; img-src 'self' data: https://imgquarry.com https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline'; font-src 'self'; frame-src https://www.googletagmanager.com; base-uri 'self'; form-action 'self' https://api.web3forms.com; frame-ancestors 'self'
```

Each host is load-bearing:

- `www.googletagmanager.com` — the container script, **plus `frame-src`** for the `<noscript>` iframe.
- `api.web3forms.com` — the lead POST, needed in `connect-src` **and** `form-action`. The form uses
  `fetch`, so `connect-src` is the one that actually gates it; `form-action` is belt-and-braces.
- `imgquarry.com` — the OG card host from `site.config.json` (`images.mediaHost`).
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

Then swap `'unsafe-inline'` for `'sha256-…'` in `script-src`. **Pin this to the build gate**: the hash
changes if the kit's snippet changes or if `analytics.gtmId` changes in the manifest, and a stale hash
kills GTM silently — the pages still look perfect while every conversion signal disappears.

### Process

Ship report-only → collect for at least a week of real traffic, including one real form submission and
one GTM-tracked call/WhatsApp click → only then tighten and switch to enforcing. Shipping an enforcing
CSP untested breaks the lead form or analytics with no visible symptom, and on a lead-gen site that is
a revenue bug, not a styling bug.

## `public/_redirects` — not present, and that is fine for now

`public/` contains exactly `_headers` and an empty `images/`. There is no `_redirects`. All slugs are
English and stable (`construction-guidance`, `cctv`, `alarm-systems`, `intercom`, `access-control`,
`infrastructure`; ten English city slugs). Under `output: "export"` a `_redirects` file is the **only**
way to issue a 301 — so if a slug is ever renamed, creating that file is part of the rename, not a
follow-up. Renaming without it drops the URL's accumulated equity and 404s every external link.

## The lead form

- POSTs to `https://api.web3forms.com/submit` over HTTPS (`LeadForm.tsx:17,78-90`) with a
  **public-by-design** access key: `SITE.formAccessKey`, sourced from `site.config.json` →
  `contact.formAccessKey`, itself synced from the hub roster. It ships in the client bundle. It is not
  a leaked secret; do not report it as one.
- Honeypot field `bot_trap` (`LeadForm.tsx:230-237`), checked first and silently faked-successful
  (`LeadForm.tsx:40-44`). No client-side rate limiting — acceptable at this volume; Web3Forms applies
  its own.
- **No PII in `dataLayer`.** `trackEvent("lead_submit", { form: "lead" })` (`LeadForm.tsx:97`) fires
  only on a confirmed send — not on the honeypot early return, not on the local-dev simulation — and
  carries no name, phone or message. Keep it that way.
- A missing key used to fake success everywhere; `LeadForm.tsx:63-76` now simulates **only** when
  `NODE_ENV !== "production"` and surfaces a real error otherwise. That is the correct behaviour: a
  silent fake success in production swallows leads.
- **Consent gap:** the footer line at `LeadForm.tsx:267-269` ("הפרטים שלכם נשמרים אצלנו בלבד…") is
  plain text. `/legal/privacy/` exists and is linked only from `components/layout/Footer.tsx:139`.
  Link it from the form itself — the form is where PII is actually collected.

## Secret hygiene

The only key anywhere in the repo is the public Web3Forms one. `.env.production` is committed and
documents why (it is a form id, already inlined into the client JS). Two dead knobs are worth removing
so nobody wires a real secret into a path nothing reads — both verified unreferenced across `app/`,
`components/`, `lib/`, `data/` and `scripts/`:

- `NEXT_PUBLIC_SITE_URL` — nothing reads it; the canonical URL comes from `manifest.url` via
  `lib/site.ts:16`.
- `NEXT_PUBLIC_GA_ID` (in `.env.example` only) — nothing reads it; GA4 routing happens inside the
  shared GTM container.

```bash
npm audit --omit=dev    # runtime - matters
npm audit               # includes dev - usually informational for a static export
```

Report those two separately. A devDependency advisory does not ship to users on a static export.

## The second origin

`wrangler.jsonc` still sits in the repo root declaring a Workers static-assets deployment, and the old
`visionsecurity` Worker still exists in the account. A Workers Custom Domain **outranks** a Pages
custom domain, so a stray `npx wrangler deploy` re-points the live site at a stale second origin
serving old HTML with none of the newer headers. See `/deploy-vision-security`.

## Checklist

- [ ] Change made in `public/_headers`, then **verified with `curl -sSI` against the live site** after
      the deploy — never from the file.
- [ ] HSTS left to the zone unless the owner explicitly asks for `includeSubDomains` / `preload`.
- [ ] CSP is **report-only**, observed for a full week, including one real form submit and one tracked
      call/WhatsApp click.
- [ ] GTM inline-script hash recomputed whenever the kit or `analytics.gtmId` changes.
- [ ] Lead form links to `/legal/privacy/`.
- [ ] No PII in `dataLayer`.
- [ ] `npm audit --omit=dev` clean or triaged.
- [ ] No second live origin (`wrangler deploy` never run).

## Gotchas

- Never verify a header from the repo. Cloudflare adds (HSTS), merges (`_headers` + Pages defaults)
  and sometimes overrides. The wire is the source of truth.
- A CSP that blocks `googletagmanager.com` silently kills every conversion signal — the pages still
  render perfectly and nobody notices for weeks. This site has already lost three weeks of analytics
  once for an unrelated reason (`DEPLOYMENT.md:76-79`); do not do it a second way.
- `_headers` only takes effect after a deploy. Editing it and checking the live site immediately will
  show the old headers and send you chasing a phantom.
- Zone-level settings — HSTS, Scrape Shield / Email Address Obfuscation, AI crawler policy, cache
  rules — are the **owner's** to change. Document the toggle; never assume it was flipped.
