# Deployment — Cloudflare Workers (static assets)

Vision Security is a **Next.js static export** (`output: 'export'`) served by a **Cloudflare Worker**
using [static assets]. No server, no Node process, no cPanel, and **not** Cloudflare Pages.
`npm run build` produces a self-contained `./out` folder; `npx wrangler deploy` uploads it.

> **This file previously documented Cloudflare Pages.** That was wrong and contradicted
> `wrangler.jsonc`. Creating a Pages project for this domain would stand up a *competing second
> deployment* of the same site — do not do it. If you find a `vision-security` Pages project, it is
> a mistake and should be deleted.

## How it is wired

| Piece | Value |
|---|---|
| Worker name | `visionsecurity` |
| Cloudflare account | `RA websquadinc` (`…e20d`) |
| Config | `wrangler.jsonc` → `assets.directory: ./out`, `not_found_handling: 404-page` |
| Routes in config | **none declared** — so `wrangler deploy` updates the script and never touches routing |
| DNS | one **proxied `AAAA` → `100::`** (IPv6 discard prefix) |

That `AAAA 100::` is deliberate and is the giveaway for this architecture: there is no origin server to
reach, so Cloudflare hands every request to the Worker. A Pages setup would instead be a `CNAME` to
`<project>.pages.dev`. Security headers come from `public/_headers`, copied into `./out` at build.

One more reason the Worker matters: **Worker responses bypass Scrape Shield**, so Cloudflare's
"Email Address Obfuscation" — which is ON for this zone, as it is for every IL zone — never rewrites
the pages here. On a normal origin it turns each `mailto:` into `/cdn-cgi/l/email-protection#<hex>`,
a URL that returns **404**, and prints `[email protected]` mid-Hebrew-sentence. The address appears on
all 30 pages, so that immunity was doing a lot of quiet work. Since 2026-07-30 the markup is wrapped
in `email_off` markers (`components/ui/EmailOff.tsx`), so the pages are now correct on any origin —
but do not treat that as licence to move off Workers casually.

## Deploy

Credentials live in the Sys Admin control plane — never hardcoded, never committed:

```powershell
. "C:\Users\robiu\antigravity\Projects\Sys Admin\scripts\lib\env.ps1"; Import-DotEnv
cd "C:\Users\robiu\antigravity\Projects\visionsecurity.co.il"
npm run build
npx wrangler deploy
```

`Import-DotEnv` supplies `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, so wrangler does not
prompt and `wrangler login` is not needed.

**Required token permission:** `Account` → `Workers Scripts` → **Edit**.
`Zone` → `Workers Routes` → `Edit` is deliberately **not** granted — this config declares no routes, and
withholding it means a stray deploy cannot repoint the live domain. Worker uploads are atomic, so an
under-scoped token fails cleanly without changing what is live.

Sanity-check before deploying that the Worker already exists — otherwise `wrangler deploy` creates a
*new* script with no route attached, leaving the site unchanged and a stray Worker behind:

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
- Replace remaining placeholder assets: logo/favicon, real project photos, verified reviews.
- An **orphaned WordPress install** still sits on the old cPanel account for this domain, dormant behind
  the proxy and unpatched. It should be decommissioned via Sys Admin's guarded flow.

[static assets]: https://developers.cloudflare.com/workers/static-assets/
