# CLAUDE.md — Vision Security (וויז'ן סקיוריטי)

Project rulebook for AI coding sessions. **Project rules here override global rules.**
Business/content decisions live in [`brief.md`](./brief.md); setup intent in
[`SETUP_PROMPT.md`](./SETUP_PROMPT.md).

## What this project is

Marketing website for **Vision Security** — security cameras, alarm systems, intercom,
access control, low-voltage infrastructure, and a flagship **construction-phase project
management** service (accompanying developers/contractors/site foremen from planning to
delivery). Hebrew, RTL, local Israeli service business.

- **Brand & legal name:** Vision Security (וויז'ן סקיוריטי)
- **Domain:** https://visionsecurity.co.il
- **Founded:** 2014
- **Phone:** 055-6601006

## Current stage: SCAFFOLD ONLY

The repo holds config, folder structure, typed shells, and **empty route shells**.
**Do NOT** build UI components, page layouts, or marketing copy until explicitly asked.
Empty pages intentionally `return null` with a `// TODO` describing intent.

## Stack (do not change without instruction)

- Next.js 14 App Router, **static export** (`output: 'export'`, `trailingSlash: true`) → deploys to **Cloudflare Pages** (`./out`). No server, no API routes — the lead form is client-side (wire to an external form service or WhatsApp/tel).
- TypeScript `strict: true`, `noUncheckedIndexedAccess`. **Zero `any`** — use `unknown` + narrowing.
- Tailwind CSS **v4** (CSS-first `@theme` in `app/globals.css`; fleet standard, migrated 2026-07-09), mobile-first. `lucide-react`, `framer-motion`, `clsx`, `tailwind-merge`.
- Fonts: Rubik (headings) / Heebo (body) via `next/font` (`lib/fonts.ts`).
- Locale `he-IL`, `dir="rtl"`.

## RTL — hard rule

Use **logical** Tailwind utilities; **physical directional utilities are banned** and the
pre-flight hook rejects them:

- ✅ `ps-/pe-`, `ms-/me-`, `start-/end-`, `text-start/text-end`, `rounded-s-/rounded-e-`,
  `border-s-/border-e-`, `space-x-* space-x-reverse`.
- ❌ `pl-/pr-`, `ml-/mr-`, `left-/right-`, `text-left/text-right`, `rounded-l-/rounded-r-`,
  `border-l-/border-r-`.
- Raw CSS: use inline logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`).

## Israeli formatting (COPYWRITER-IL)

- Phone `055-6601006`, currency `₪`, dates `DD/MM/YYYY`.
- Tone: friendly-professional, "אנחנו", emphasize "שקט נפשי". Avoid "זול", hype, fear-mongering.

## Accessibility & security (A11Y-SEC-AUDITOR)

- WCAG 2.0 AA + Israeli Standard **IS 5568**. Contrast ≥ 4.5:1. Keyboard-navigable, visible
  focus, semantic landmarks, `prefers-reduced-motion` honored.
- Lead form: honeypot (`lib/validation.ts`) + server validation. Secrets stay server-side
  (never `NEXT_PUBLIC_*`). Never log raw PII. Accessibility statement page required.

## SEO / structured data (ARCHITECT-RTL)

- Per-page metadata via `lib/seo.ts` (`buildMetadata`) — canonical + OG, `he_IL`.
- `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts` are dynamic; keep them fed from
  `data/*`.
- JSON-LD via `lib/structured-data.ts`: LocalBusiness/SecuritySystemInstaller, Service, FAQPage.

## Conventions

- Import alias `@/*` → project root. Data in `data/`, config/helpers in `lib/`,
  components in `components/{ui,sections,layout}`.
- `lib/site.ts` is the single source of truth for NAP/brand data. Values marked
  `TODO(confirm)` are open assumptions (see brief.md checklist) — don't invent facts.
- Never edit generated output: `.next/`, `node_modules/`, `next-env.d.ts`.
- **Commit automatically, without asking** — once a change passes the gate below, commit it.
  Don't leave finished work sitting uncommitted waiting for permission.
- **Push and deploy still need an explicit ask.** Those are outward-facing; committing is not.
- Run `npm run preflight`, `npm run lint`, `npm run typecheck` before proposing a change is
  "done" — and before committing it.

## AI personas

Specialized agents live in [`.claude/agents/`](./.claude/agents/) (and mirrored in
`.cursor/rules/`): **ARCHITECT-RTL** (structure/RTL/SEO), **COPYWRITER-IL** (Hebrew copy),
**A11Y-SEC-AUDITOR** (IS 5568 / WCAG + security). Route work to the matching persona.

## Skills

Reusable procedures live in [`.claude/skills/`](./.claude/skills/). Available:

- **new-service** — add a service end-to-end (`data/services.ts` entry + route/sitemap
  verification + Service JSON-LD).
- **new-city** — add a local-SEO city page (`data/cities.ts` entry + route/sitemap +
  LocalBusiness `areaServed`).
- **new-section** — scaffold a `components/sections/*` component in the RTL +
  Tailwind-logical house style.
- **preflight** — run the quality gate (RTL guard + typecheck + lint) and report.
