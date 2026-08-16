# Vision Security — וויז'ן סקיוריטי

Marketing website for **Vision Security** (security cameras, alarm systems, intercom,
access control, low-voltage infrastructure, and end-to-end construction-phase project
management). Hebrew, RTL.

> **Scaffold status:** This repository currently contains the **workspace scaffold only** —
> config, folder structure, typed shells, empty route shells, agent rules, and pre-flight
> hooks. UI components, page layouts, and marketing copy are **intentionally not built yet**
> (see [`SETUP_PROMPT.md`](./SETUP_PROMPT.md)). Content and design are driven by
> [`brief.md`](./brief.md).

## Stack

| Layer       | Choice                                                    |
| ----------- | --------------------------------------------------------- |
| Framework   | Next.js 14 (App Router, SSG-first)                        |
| Language    | TypeScript (`strict: true`, no `any`)                     |
| Styling     | Tailwind CSS 3.4 (mobile-first, RTL logical properties)   |
| UI / motion | `lucide-react`, `framer-motion`, `clsx`, `tailwind-merge` |
| Fonts       | Rubik (headings) · Heebo (body) via `next/font`           |
| Locale      | `he-IL`, `dir="rtl"`                                      |
| Build       | Static export (`output: 'export'` → `./out`)              |
| Hosting     | Cloudflare Pages (see [DEPLOYMENT.md](./DEPLOYMENT.md))   |

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in real values
npm run dev
```

## Scripts

| Script              | Purpose                                             |
| ------------------- | --------------------------------------------------- |
| `npm run dev`       | Local dev server                                    |
| `npm run build`     | Production build                                    |
| `npm run lint`      | ESLint (next/core-web-vitals + typescript)          |
| `npm run typecheck` | `tsc --noEmit`                                      |
| `npm run format`    | Prettier (with Tailwind class sorting)              |
| `npm run preflight` | RTL guard — scans for banned physical CSS/utilities |

## Project structure

```
app/               App Router routes (static-exported)
  legal/           Privacy · Accessibility · Terms
  service-areas/   Local-SEO city pages ([city])
  services/        Services index + [slug] detail
components/         ui · sections · layout (to be built)
content/           MDX / long-form content (to be added)
data/              Typed content shells (services, cities, faqs, testimonials)
lib/               site config, fonts, seo, structured-data, validation, utils
.claude/agents/    AI personas (ARCHITECT-RTL, COPYWRITER-IL, A11Y-SEC-AUDITOR)
.cursor/rules/     Same personas as Cursor rules
scripts/           preflight-rtl-check.mjs
.githooks/         pre-commit (runs pre-flight)
```

## Conventions

- **RTL:** use logical Tailwind utilities (`ps-`, `pe-`, `ms-`, `me-`, `text-start`,
  `space-x-reverse`). Physical ones (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`,
  `text-left`, `text-right`) are **rejected by the pre-flight hook**.
- **Accessibility:** WCAG 2.0 AA + Israeli standard IS 5568; contrast ≥ 4.5:1.
- **Formatting:** phone `055-6601006`, currency `₪`, dates `DD/MM/YYYY`.

See [`CLAUDE.md`](./CLAUDE.md) for the full rulebook.
