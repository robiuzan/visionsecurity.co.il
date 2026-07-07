# Deployment — Cloudflare Pages (static)

Vision Security is a **Next.js static export** (`output: 'export'`) deployed to
**Cloudflare Pages** — the same architecture as `gagoline.co.il` / `thermoleak.co.il`.
No server, no Node process, no cPanel. `npm run build` produces a self-contained `./out`
folder of HTML/CSS/JS.

---

## 1. Build locally (sanity check)

```bash
npm install
npm run build      # → ./out
```

`./out` contains: `index.html`, per-route folders with `index.html` (trailing-slash URLs),
`_next/` assets, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `404.html`, `_headers`.

---

## 2. Deploy to Cloudflare Pages

### Method A — Git-connected (recommended)

1. Push this repo to GitHub (or GitLab).
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo.
3. Build settings:
   - **Framework preset:** `Next.js (Static HTML Export)` — or `None`.
   - **Build command:** `npx next build`
   - **Build output directory:** `out`
   - **Environment variable:** `NODE_VERSION = 20`
4. **Save and Deploy.** Every push to the production branch auto-builds and deploys.

### Method B — Direct upload (no repo)

Requires a Cloudflare login (`wrangler login`, done once by the account owner):

```bash
npm run build
npx wrangler pages project create vision-security --production-branch main
npx wrangler pages deploy out --project-name=vision-security
```

---

## 3. Connect the domain `visionsecurity.co.il`

Because the domain's DNS already lives on Cloudflare:

1. Pages project → **Custom domains → Set up a custom domain** → `visionsecurity.co.il`.
2. Add `www.visionsecurity.co.il` too, then add a **Redirect Rule** `www → apex`
   (or apex → www — pick one canonical host).
3. Cloudflare auto-creates the CNAME and issues SSL (Universal SSL) — **no origin cert
   needed**, nothing to configure in “SSL/TLS mode.” HTTPS is end-to-end and automatic.
4. First deploy propagates in seconds–minutes. Cloudflare purges Pages cache on each deploy.

> This replaces the earlier Hetzner + cPanel idea entirely — Cloudflare Pages is the host.

---

## 4. The contact form (Web3Forms — already wired)

The site is static (no server-side `/api/contact`). The lead form
(`components/forms/LeadForm.tsx`) already POSTs to **Web3Forms**, so all that's left is the key:

1. Sign up free at **https://web3forms.com** and create an access key.
2. Set the **delivery inbox** there to `info@visionsecurity.co.il`.
3. Provide the key as an env var (public by design):
   - **Local:** add `NEXT_PUBLIC_WEB3FORMS_KEY=your-key` to `.env.local`.
   - **Cloudflare Pages:** project → Settings → Environment variables →
     `NEXT_PUBLIC_WEB3FORMS_KEY = your-key`, then redeploy.

Behavior:
- **Key set** → real email delivery on submit (with client-side validation + honeypot).
- **Key empty** → the form falls back to a simulated success (safe for local/preview).

The **WhatsApp + click-to-call** CTAs work regardless, with no configuration.

---

## 5. After go-live

- Submit the sitemap to Google Search Console: `https://visionsecurity.co.il/sitemap.xml`.
- Add the GA4 ID (`NEXT_PUBLIC_GA_ID`) as a Pages env var when ready.
- Replace placeholder assets: logo/favicon, real project photos, verified Google reviews.
