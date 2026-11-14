# Vision Security — וויז'ן סקיוריטי

Marketing website for **Vision Security** (security cameras, alarm systems, intercom,
access control, low-voltage infrastructure, and end-to-end construction-phase project
management). Hebrew, RTL.

> **Production site**, live on Cloudflare Pages: a static export of 49 pages. **Read
> [CLAUDE.md](./CLAUDE.md) first** — it is the rulebook, and §9 keeps the current build baseline.
> Business facts are tracked in [docs/business-facts.md](./docs/business-facts.md).
> [`brief.md`](./brief.md) (the original client brief), [`SETUP_PROMPT.md`](./SETUP_PROMPT.md)
> (the prompt that set up the empty workspace) and
> [`BUILD_WEBSITE_PROMPT.md`](./BUILD_WEBSITE_PROMPT.md) (the original build prompt — it predates
> every later rule, e.g. it still asks for `framer-motion`, removed 2026-08-30) are background only
> — none is a source of confirmed facts or of current instructions.

## Stack

| Layer     | Choice                                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------------------------- |
| Framework | Next.js 14.2 (App Router, static export)                                                                              |
| Language  | TypeScript (`strict: true`, `noUncheckedIndexedAccess`, no `any`)                                                     |
| Styling   | Tailwind CSS v4 (CSS-first `@theme` in `app/globals.css`; RTL logical utilities only)                                 |
| UI        | `lucide-react`, `clsx`, `tailwind-merge`; `@ishub/site-kit` (vendored tarball)                                        |
| Fonts     | Rubik (headings) · Heebo (body) via `next/font`                                                                       |
| Locale    | `he-IL`, `dir="rtl"`                                                                                                  |
| Build     | Static export (`output: 'export'` → `./out`)                                                                          |
| Hosting   | Cloudflare Pages, direct upload — pushing to `main` deploys nothing ([DEPLOYMENT.md](./DEPLOYMENT.md), CLAUDE.md §10) |

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: only NEXT_PUBLIC_WEB3FORMS_KEY is read, a local-dev fallback
npm run dev
```

Business data (NAP, the form key, the GTM id) comes from `site.config.json`, which is synced from
the hub roster — never edited here (CLAUDE.md §5).

## Scripts

| Script                  | Purpose                                                               |
| ----------------------- | --------------------------------------------------------------------- |
| `npm run dev`           | Local dev server                                                      |
| `npm run build`         | Production build, wrapped in the live-kit, image and link-graph gates |
| `npm run gate`          | The full gate: preflight, lint, typecheck, format:check, build        |
| `npm run lint`          | ESLint (next/core-web-vitals + typescript)                            |
| `npm run typecheck`     | `tsc --noEmit`                                                        |
| `npm run format`        | Prettier (with Tailwind class sorting)                                |
| `npm run format:check`  | Prettier check (part of the gate)                                     |
| `npm run preflight`     | RTL guard — scans for banned physical CSS/utilities                   |
| `npm run images:check`  | Page-images gate over `./out` (also in postbuild)                     |
| `npm run images:status` | Page-image coverage                                                   |
| `npm run dev:images`    | Dev server that shows draft image candidates with a «טיוטה» badge     |
| `npm run links:check`   | Link-graph gate over `./out` (also in postbuild)                      |

## Project structure

```
app/               App Router routes (static-exported): services, construction, service-areas,
                   solutions, guides, pricing, gallery, about, reviews, faq, contact, legal
components/        ui · sections · images · layout · forms · live
content/           images/ (page-image manifest, notes, plan) · live/ (announcement registers)
data/              Typed content (services, cities, solutions, guides, faqs, process, gallery,
                   team-band, testimonials)
lib/               site facts and copy constants, seo, structured-data, images, brand, utils, …
docs/              Strategy docs and acceptance bars (CLAUDE.md §12)
public/            _headers, _redirects, llms.txt, images/, brand/, icons/, assets/
scripts/           The RTL guard and the build / CI checks (live kit, images, link graph, …)
.claude/agents/    13 agent definitions (CLAUDE.md §12)
.cursor/rules/     Cursor mirrors of the agents (three grouped rule files)
.githooks/         pre-commit (runs pre-flight)
```

## Conventions

- **RTL:** use logical Tailwind utilities (`ps-`, `pe-`, `ms-`, `me-`, `text-start`,
  `space-x-reverse`). Physical ones (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`,
  `text-left`, `text-right`) are **rejected by the pre-flight hook**.
- **Accessibility:** WCAG 2.1 AA + Israeli standard IS 5568; contrast ≥ 4.5:1 (CLAUDE.md §8).
- **Formatting:** phone `055-6601006`, currency `₪`, dates `DD/MM/YYYY`.

See [`CLAUDE.md`](./CLAUDE.md) for the full rulebook.
