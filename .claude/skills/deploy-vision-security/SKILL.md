---
name: deploy-vision-security
description: Ship visionsecurity.co.il to production — the fleet ops/deploy-site.ps1 dry-run-then--Confirm flow, the manual wrangler pages deploy from DEPLOYMENT.md, why pushing to main deploys nothing and the CI workflow is build-only, the site-kit tarball/lockfile staleness trap and the vendored tarball that now guards against it, the out.prev rollback, and live post-deploy verification. Use when publishing. Triggers: "deploy", "ship it", "העלה לאוויר", "publish the site", "go live", "roll back", "why isn't my change live", "the site is stale".
---

# Deploy Vision Security

## The one thing to know

**Production is Cloudflare Pages project `visionsecurity`, via wrangler direct upload of `./out`.
Pushing to `main` deploys nothing.**

`.github/workflows/ci.yml` is **build-only**: it runs the gate and asserts the export, and ships nothing.
A commit is a commit; a deploy is a separate, explicit act on this workstation.

Verified live on 2026-11-14, while production still ran the 2026-11-13 build:

| Check                                         | Result                                                                                                             |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `curl -sSI https://visionsecurity.co.il/`     | `200`, `Server: cloudflare`, `cf-cache-status: DYNAMIC`                                                            |
| `curl -sSI https://www.visionsecurity.co.il/` | `301` → `https://visionsecurity.co.il/` — **both** apex and `www` are proxied CNAMEs to `visionsecurity.pages.dev` |
| `curl -s .../sitemap.xml \| grep -c '<url>'`  | `46` — `45` once the current tree ships (`/legal/terms/` is noindex and left the sitemap on 2026-11-14)            |

Roster truth: `Israeli services sites/roster/roster.json` → `hosting.target: "cloudflare-pages"`,
`hosting.pagesProject: "visionsecurity"`, `cloudflareAccount: "main"`.

## The command

Deploying is a **production mutation**. It runs dry first, and it always asks.

```powershell
# preview - safe, changes nothing
powershell -File "c:/Users/robiu/antigravity/Projects/Israeli services sites/ops/deploy-site.ps1" -Domain visionsecurity.co.il -DryRun

# execute - only after the user asks
powershell -File "c:/Users/robiu/antigravity/Projects/Israeli services sites/ops/deploy-site.ps1" -Domain visionsecurity.co.il -Confirm
```

Other flags (`ops/deploy-site.ps1:60-68`): `-BuildOnly` (build + output gate, no upload),
`-DeployOnly` (ship the existing `out/` as-is — this is the rollback path), `-SkipDriftCheck`
(only when the roster is knowingly ahead of DNS).

`-DeployOnly` re-runs only the output gate (step 6) and the page-images gate on that `out/`
(`deploy-site.ps1:280-302`), not the CSP hash check or the link-graph gate. Both run in `postbuild`,
after `next build` has written `out/`, so a build that fails there leaves a complete, unmarked
`out/`. Use `-DeployOnly` only on an `out/` whose full `npm run build` passed.

## What the script does, and why each step exists

1. Resolves the Pages project from the roster → `visionsecurity` (`deploy-site.ps1:197-199`).
2. **Drift check** (`Test-PagesBinding`, `deploy-site.ps1:104-114`) — asks the Cloudflare Pages API
   whether that project actually serves `visionsecurity.co.il`. This is the guard against
   wrangler-pushing into a project nothing resolves to, which reports success while changing nothing
   the public can see.
3. Refuses outright if `hosting.target` is not `cloudflare-pages` (`deploy-site.ps1:206-209`).
4. Installs dependencies, busting caches (see the trap below).
5. `npm run build` — its `prebuild` and `postbuild` gates included (`/qa-build-gate` §1).
6. **Output gate** (`Test-OutDir`, `deploy-site.ps1:128-167`) — fails the deploy if `out/index.html`
   is missing, if `out/` has under 20 files, if `out/` is a draft preview (`.live-draft`,
   `.images-draft` or `images/_candidates/`), if `og:image` is still an SVG, or — because
   `site.config.json` sets `images.mediaHost: "imgquarry.com"` — if the emitted `<head>` has no
   `rel="preconnect"` to that host. That preconnect is `app/layout.tsx:74-76`; deleting it fails the
   gate, by design.
7. Moves the previous `out/` to `out.prev/` **before** the build wipes it (`deploy-site.ps1:246-259`);
   a draft preview `out/` is discarded instead, so `out.prev/` always holds the last real export.
8. `npx wrangler pages deploy .\out --project-name visionsecurity --branch main --commit-dirty=true`.
9. Appends a row to the hub's `logs/deploys.csv`.

## The staleness trap — and why this repo is now protected

The script's cache-buster (`Update-VendoredKit`, `deploy-site.ps1:171-189`) looks for
`vendor\ishub-site-kit-0.0.0.tgz` and **returns `$false` immediately if it is absent**. Vision
Security used to have no `vendor/` folder — `package.json` pointed straight at the hub tarball — so
the cache-buster silently no-opped and `.next` was never cleared.

The kit is **now vendored at `vendor/ishub-site-kit-0.0.0.tgz`**, so the step runs. Keep it that way:
repointing `package.json` back at the hub path would silently disable the guard _and_ break CI.

Both halves of the trap produce a **successful build of the wrong code** with no error anywhere:

- **npm caches `file:` tarballs by lockfile integrity.** On 2026-08-16 `package-lock.json` pinned the
  **July** tarball's hash, so npm restored the kit from cache and never read the newer one on disk.
  `import { ogImageMeta } from "@ishub/site-kit"` (`app/layout.tsx:2`) failed to compile until the
  dependency was force re-resolved — even though `ogImageMeta` had existed in the hub for days, and
  even after `rm -rf node_modules/@ishub && npm install`.
- **Next caches compiled modules under `.next/`.** Even with correct `node_modules`, a rebuild can
  emit the previous kit's components.

Taking a new kit build:

```bash
powershell -File "c:/Users/robiu/antigravity/Projects/Israeli services sites/ops/bump-site-kit.ps1" -Confirm
rm -rf .next out
npm install --no-audit --no-fund
npm run build
```

Cheap staleness check: compare `../Israeli services sites/packages/site-kit/ishub-site-kit-0.0.0.tgz`
mtime against `node_modules/@ishub/site-kit/package.json` mtime. Hub newer → reinstall by path.

## The manual path (and the landmine inside it)

`DEPLOYMENT.md:49-60` documents the wrangler route directly, with credentials from the Sys Admin
control plane — never hardcoded, never committed:

```powershell
. "C:\Users\robiu\antigravity\Projects\Sys Admin\scripts\lib\env.ps1"; Import-DotEnv
$env:CLOUDFLARE_API_TOKEN = $env:CLOUDFLARE_TOKEN_main
npm run build
npx wrangler pages deploy .\out --project-name visionsecurity --branch main
```

**Do not run plain `npx wrangler deploy`.** `wrangler.jsonc` has been a **Pages** config since
2026-08-30 (`"name": "visionsecurity"`, `pages_build_output_dir: "./out"`), so a bare
`wrangler deploy` now refuses and points at `wrangler pages deploy`. Until then it declared a Workers
static-assets config, which made a bare deploy look valid. Per `DEPLOYMENT.md:24-27`, a **Workers
Custom Domain outranks a Pages custom domain** — re-binding the old Worker would silently take the
site back off Pages. The verb is always `wrangler pages deploy`.

**`DEPLOYMENT.md` keeps a Workers-era section — do not follow it.** Lines 68-80 are Workers-era
leftovers, marked obsolete in place since 2026-11-14 (lines 62-66): they claim the token needs
`Account → Workers Scripts → Edit` and offer a "sanity check" that greps `…/workers/scripts` for the
script id. That check has nothing to do with a Pages deploy and will mislead. The Pages equivalent is
the script's own drift check, or:

```bash
curl -s -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/visionsecurity" \
  | tr ',' '\n' | grep -i 'visionsecurity.co.il'
```

## Before you deploy

Run the full gate. `npm run preflight` is Vision-Security-specific and has no fleet twin — it is
`node scripts/preflight-rtl-check.mjs`, a repo-wide scan of `app/`, `components/`, `content/` that
**exits 1** on banned physical direction utilities (`pl-/pr-`, `ml-/mr-`, `left-/right-`,
`text-left/text-right`, `rounded-l-/rounded-r-`, `border-l-/border-r-`; see the `BANNED` table at
`scripts/preflight-rtl-check.mjs:17-23`). It is also wired into `.githooks/pre-commit`
(`git config core.hooksPath .githooks`) and into a `PostToolUse` hook in `.claude/settings.json`.

```bash
npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build
```

Two stop-ship items specific to this repo:

- **`app/sitemap.ts:27-42` is hand-maintained.** `staticPaths` is a literal list. A new route builds
  and ships perfectly while being silently absent from the sitemap (CI's sitemap-parity step fails
  it; a local build does not). The arithmetic must hold: 14 static + 5 services (the flagship
  canonicalises to `/construction/` and is left out) + 10 cities + 6 solutions + 10 guides = **45**,
  and `find out -name index.html` should be **49** (47 content pages + the noindex
  `/contact/thank-you/` + `app/not-found.tsx`). `/legal/terms/` is a content page but noindex, so it
  is not in the sitemap.
- **`data/testimonials.ts` ships five invented 5-star testimonials** carrying
  `TODO(client): replace with real, verified Google reviews` at line 5. They render as visible text.
  This is not a schema violation — `lib/structured-data.ts` emits no `Review`/`AggregateRating` — but
  do not deploy a _new_ fabricated review, and flag the existing block to the owner.

## After you deploy

```bash
curl -sSI https://visionsecurity.co.il/ | head -20
curl -s https://visionsecurity.co.il/ | grep -o 'GTM-[A-Z0-9]*' | sort -u          # expect GTM-KWGGH438
curl -s https://visionsecurity.co.il/sitemap.xml | grep -c '<url>'                  # expect 45
curl -o /dev/null -s -w '%{http_code}\n' "https://www.googletagmanager.com/gtm.js?id=GTM-KWGGH438"   # expect 200
curl -o /dev/null -s -w '%{http_code}\n' https://visionsecurity.co.il/services/construction-guidance/  # expect 200
curl -o /dev/null -s -w '%{http_code}\n' https://www.visionsecurity.co.il/                           # expect 301 (to the apex)
curl -s https://visionsecurity.co.il/contact/ | grep -c 'cdn-cgi/l/email-protection'  # expect 0
curl -sSI https://visionsecurity.pages.dev/ | grep -i x-robots-tag                  # expect noindex
curl -sSI https://<hash>.visionsecurity.pages.dev/ | grep -i x-robots-tag           # expect noindex
curl -sSI https://visionsecurity.co.il/ | grep -i x-robots-tag                      # expect nothing
```

The last three check the two host-scoped `X-Robots-Tag: noindex` rules in `public/_headers`: they
keep the production alias and each per-deploy host out of search and must never reach the apex or
`www`. wrangler prints the deployment's `<hash>` URL at the end of the deploy. **If the apex ever
shows `X-Robots-Tag`, roll back from `out.prev/` at once.**

Re-run all of these after every deploy. On 2026-11-14, before the current tree shipped, the wire
gave 200 for GTM and the twin, 301 for `www`, no `email-protection` link, and 46 sitemap URLs;
`visionsecurity.pages.dev` sent no `X-Robots-Tag` yet, because the noindex rules arrive with the
next deploy. The GTM check matters more here than anywhere: this site sat on a stale build **from
2026-07-07 until 2026-07-30**, serving HTTP 200 the whole time while collecting nothing
(`DEPLOYMENT.md:96-99`). A stale static host is silent. Always verify against the live URL, never
against the build directory.

## Email Address Obfuscation — keep it OFF

The zone's Scrape Shield "Email Address Obfuscation" setting must stay **off**. When on, Cloudflare
rewrites every `mailto:` into `/cdn-cgi/l/email-protection#<hex>` — a URL that **404s** — and prints
`[email protected]` mid-Hebrew-sentence. Worker responses used to bypass Scrape Shield; **Pages does
not**, so the migration made this a live risk. `components/ui/EmailOff.tsx` wraps mail links in
`<!--email_off-->` / `<!--email_on-->` markers as belt-and-braces, but the zone setting is the real
control and it is the owner's to flip. If mail links break after a deploy, check it first.

## Rollback

`out.prev/` holds the previous export (the script prints the command on exit):

```powershell
npx wrangler pages deploy .\out.prev --project-name visionsecurity --branch main
```

Cloudflare Pages also retains prior deployments in the dashboard and can roll back there, which is
usually faster and does not need a local `out.prev`. Offer both and let the user choose.

## Rules

- **Never deploy without being asked.** Not as the last step of a task, not "while I'm here".
  Committing is automatic here (CLAUDE.md); pushing and deploying are not.
- Never run `wrangler deploy` — only `wrangler pages deploy`. See the Workers landmine above.
- Never use `-SkipDriftCheck` to make a failing deploy pass. A drift failure means the deploy would
  have gone somewhere nobody can see.
- Never edit `site.config.json` as part of a deploy. It syncs from
  `Israeli services sites/roster/sites/visionsecurity.json`; edit there.
- Never deploy with a red `npm run preflight`, a hand-drifted sitemap, or a failing output gate.
- Zone settings (Email Obfuscation, HSTS, cache rules, AI crawler policy) are the owner's to change;
  a deploy does not touch them.
