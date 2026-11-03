# Deployment — Cloudflare Pages

Vision Security is a **Next.js static export** (`output: 'export'`) served by **Cloudflare Pages**
(project `visionsecurity`). No server, no Node process, no cPanel. `npm run build` produces a
self-contained `./out` folder; `npx wrangler pages deploy` uploads it.

> **History — read before "fixing" this file again.** It documented Pages, was corrected to Workers
> on 2026-07-30 (because the site really was a Worker then), and is now Pages again after the
> 2026-08-02 fleet migration. The Worker is gone from the routing path. Check `wrangler.jsonc`
> against reality before trusting any statement here.

## How it is wired

| Piece              | Value                                                                     |
| ------------------ | ------------------------------------------------------------------------- |
| Pages project      | `visionsecurity` → `visionsecurity.pages.dev`                             |
| Cloudflare account | `RA websquadinc` (`…e20d`)                                                |
| DNS                | apex **and** `www`, both **proxied `CNAME` → `visionsecurity.pages.dev`** |
| Deploy             | direct upload of `./out` (no Git-connected build)                         |

`www` did not exist before the migration — the Worker served the apex only.

**The old Worker (`visionsecurity`) is still deployed but no longer bound to the domain.** It is the
rollback target and must not be deleted before **2026-08-09**. Its Workers Custom Domain binding was
removed during the cutover; that binding is what produced the old proxied `AAAA → 100::` record. Note
for anyone tempted to re-run `npx wrangler deploy`: a **Workers Custom Domain outranks a Pages custom
domain**, so re-binding it would silently take the site back off Pages.

Security headers come from `public/_headers`, which Pages serves natively (verified live:
`X-Content-Type-Options: nosniff`). That is worth keeping — the fleet API token lacks Transform
Rules/Rulesets scope, so `_headers` is the only working route to security headers on these zones.

**Email obfuscation:** Worker responses bypassed Scrape Shield; Pages does **not**. Cloudflare's
"Email Address Obfuscation" rewrites each `mailto:` into `/cdn-cgi/l/email-protection#<hex>`, a URL
that returns **404**, and prints `[email protected]` mid-Hebrew-sentence — and 58 built files here
contain `mailto:`. The zone setting was therefore turned **off** during the migration, and the markup
is also wrapped in `email_off` markers (`components/ui/EmailOff.tsx`) as belt-and-braces. If mail
links ever break, check that zone setting first.

## Deploy

Credentials live in the Sys Admin control plane — never hardcoded, never committed:

```powershell
. "C:\Users\robiu\antigravity\Projects\Sys Admin\scripts\lib\env.ps1"; Import-DotEnv
$env:CLOUDFLARE_API_TOKEN = $env:CLOUDFLARE_TOKEN_main
cd "C:\Users\robiu\antigravity\Projects\visionsecurity.co.il"
npm run build
npx wrangler pages deploy .\out --project-name visionsecurity --branch main
```

`Import-DotEnv` supplies `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, so wrangler does not
prompt and `wrangler login` is not needed.

**Required token permission:** `Account` → `Workers Scripts` → **Edit**.
`Zone` → `Workers Routes` → `Edit` is deliberately **not** granted — this config declares no routes, and
withholding it means a stray deploy cannot repoint the live domain. Worker uploads are atomic, so an
under-scoped token fails cleanly without changing what is live.

Sanity-check before deploying that the Worker already exists — otherwise `wrangler deploy` creates a
_new_ script with no route attached, leaving the site unchanged and a stray Worker behind:

```bash
curl -s -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/workers/scripts" \
  | tr ',' '\n' | grep '"id"'      # expect: visionsecurity
```

## Verify

```bash
curl -s https://visionsecurity.co.il/ | grep -o 'GTM-[A-Z0-9]*' | sort -u   # expect GTM-KWGGH438
curl -s -o /dev/null -w '%{http_code}\n' https://visionsecurity.co.il/services/cctv/
```

Deploys propagate in seconds. **A stale Worker is silent** — the site keeps serving an old build at
HTTP 200 with no error anywhere. This bit us once: the Worker sat on its 2026-07-07 version while the
repo and manifest both correctly carried GTM, so the site looked configured and collected nothing until
2026-07-30. After any content or analytics change, re-verify against the live URL, not the build.

## The contact form (Web3Forms — already wired)

The site is static, so there is no server-side `/api/contact`. `components/forms/LeadForm.tsx` POSTs to
`https://api.web3forms.com/submit`.

The access key comes from **`SITE.formAccessKey`** — sourced from `site.config.json`, which is synced
from the hub manifest `roster/sites/visionsecurity.json` → `contact.formAccessKey`. There is a
`NEXT_PUBLIC_WEB3FORMS_KEY` env override, but it is for **local dev only**; production reads the
manifest. To change the key, change it in the hub manifest and re-sync — do not set a Worker env var.

The key is public by design (it ships in the client bundle); the delivery inbox is configured at
Web3Forms, not here. With **no** key the form simulates success so local dev still works — which means a
missing key in production would silently swallow leads. Verify the real key is in the built bundle:

```bash
grep -rl 'api.web3forms.com' out/_next/static/chunks/    # then confirm the key string is present
```

WhatsApp and click-to-call CTAs need no configuration.

## After go-live

- Submit the sitemap to Search Console: `https://visionsecurity.co.il/sitemap.xml`.
- GA4 is **not** set per-site here: the fleet shares GTM container `GTM-KWGGH438`, and per-site GA4
  routing happens inside the container via a RegEx Table on `{{Page Hostname}}`. See
  `Israeli services sites/docs/gtm-setup.md`.
- Replace remaining placeholder assets: real project photos, verified reviews. (The logo and the
  favicon arrived 2026-11-03 — `assets/brand/README.md`.)
- An **orphaned WordPress install** still sits on the old cPanel account for this domain, dormant behind
  the proxy and unpatched. It should be decommissioned via Sys Admin's guarded flow.

[static assets]: https://developers.cloudflare.com/workers/static-assets/
