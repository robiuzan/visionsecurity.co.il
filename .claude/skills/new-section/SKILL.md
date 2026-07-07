---
name: new-section
description: Scaffold a page-section component under components/sections/* in the Vision Security RTL + Tailwind-logical house style, with correct semantics, tokens, and reduced-motion handling. Use when building a new homepage or detail-page section.
---

# new-section — scaffold a section component the house way

Creates one reusable section (Hero, TrustBar, ServicesGrid, Process, Reviews, LeadForm, …)
that satisfies ARCHITECT-RTL (RTL/structure) and A11Y-SEC-AUDITOR (semantics/contrast).
Content comes from props or `data/*` — never hardcode marketing copy in the component.

## Inputs (ask if not given)
- **Name** — PascalCase (e.g. `TrustBar`). File: `components/sections/<Name>.tsx`.
- **Props** — what data it renders (title, items, ctaHref, …). Type them; no `any`.
- **Interactive?** — needs hooks / `framer-motion` / handlers → add `"use client"`.
  Otherwise keep it a Server Component (default, preferred).

## Skeleton (starting point)
```tsx
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface <Name>Props {
  /** Section heading (Hebrew). Supplied by COPYWRITER-IL / data. */
  title: string;
  className?: string;
  children?: ReactNode;
}

export function <Name>({ title, className, children }: <Name>Props) {
  const headingId = "<name>-heading";
  return (
    <section
      aria-labelledby={headingId}
      className={cn("mx-auto w-full max-w-6xl px-4 py-16 text-start", className)}
    >
      <h2 id={headingId} className="font-heading text-3xl text-primary">
        {title}
      </h2>
      {children}
    </section>
  );
}
```

## Rules
1. **RTL only** — logical Tailwind utilities: `ps-/pe-`, `ms-/me-`, `start-/end-`,
   `text-start/text-end`, `space-x-* space-x-reverse`. Physical (`ml-/mr-/pl-/pr-/left-/
   right-/text-left/text-right`) is rejected by the pre-flight hook. Symmetric utilities
   (`mx-`, `px-`, `gap-`) are fine.
2. **Semantics (A11Y)** — a landmark (`<section aria-labelledby>`), one logical heading per
   section, `alt` on meaningful images, labelled controls. Skip-link and single `h1` are
   the page's job, not the section's.
3. **Tokens** — use brand tokens (`text-primary`, `bg-primary`, `text-secondary`,
   `bg-accent`). Verify contrast ≥ 4.5:1 — `accent` cyan `#06B6D4` on white fails for small
   text; use it on dark or for large/graphic elements only.
4. **Motion** — if using `framer-motion`, honor reduced motion (`useReducedMotion()`);
   `globals.css` already dampens animations under `prefers-reduced-motion`.
5. **No copy in the component** — text arrives via props/`data/*`. Mark any placeholder
   `// TODO: COPYWRITER-IL`.
6. **Compose**, don't inline — import the section into the relevant `app/*/page.tsx`.

## Verify before calling it done
```bash
npm run preflight
npm run typecheck
npm run lint
```

## Guardrails
- Server Component by default; reach for `"use client"` only when genuinely interactive.
- No `any`; type all props and exports.
- One section = one responsibility. Split rather than build a mega-section.
