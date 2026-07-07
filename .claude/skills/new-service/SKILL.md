---
name: new-service
description: Add a new Vision Security service end-to-end — create the data/services.ts entry, verify the dynamic route + sitemap pick it up, and wire the Service JSON-LD. Use whenever adding, scaffolding, or renaming a service offering.
---

# new-service — add a service the house way

Adds one service to the site so the `/services` index, the `/services/[slug]` detail
route, the sitemap, and structured data all stay in sync. Follows ARCHITECT-RTL rules.

## Inputs (ask if not given)
- **slug** — English, kebab-case, unique (e.g. `fire-detection`). Becomes the URL.
- **title** — Hebrew display label (e.g. `גילוי אש`). This is a factual label, not copy.
- **flagship?** — `true` only for a headline differentiator (default `false`).
- **description** — leave `""` at scaffold stage. Real marketing copy is COPYWRITER-IL's job;
  do not write it here unless explicitly asked. Mark intent with `// TODO: COPYWRITER-IL`.

## Steps
1. **Add the data entry** in [`data/services.ts`](../../../data/services.ts) — push to the
   `services` array in display order (flagship items first):
   ```ts
   { slug: "<slug>", title: "<title>", description: "", flagship: <bool> },
   ```
   Keep the `Service` type (`lib/types.ts`) satisfied. Slug must be unique — check
   `getServiceBySlug` doesn't already resolve it.

2. **No new route file needed.** `app/services/[slug]/page.tsx` already renders every entry
   via `generateStaticParams()` (SSG). Confirm the new slug appears — don't duplicate a
   static route. (Exception: a service that needs a *bespoke* landing page, like the
   flagship at `/construction`, gets its own `app/<slug>/page.tsx` — mirror that pattern.)

3. **Sitemap is automatic.** `app/sitemap.ts` maps over `services`, so the new URL is
   included. No edit required — just verify.

4. **Structured data.** When the detail page is built, emit `serviceJsonLd(service)` from
   [`lib/structured-data.ts`](../../../lib/structured-data.ts) in a
   `<script type="application/ld+json">`. At scaffold stage the helper already accepts the
   new entry — nothing to change.

5. **RTL / TS discipline.** Any markup added later must use logical Tailwind utilities
   (`ps-/pe-/ms-/me-/text-start` — never `ml-/mr-/pl-/pr-/left-/right-`). No `any`.

## Verify before calling it done
```bash
npm run preflight    # RTL guard
npm run typecheck    # tsc --noEmit
npm run lint
```
All three must pass. The `/services/<slug>` page and the sitemap should now include the
service.

## Guardrails
- Don't invent facts (pricing, warranty, brands) — those are `TODO(confirm)` in brief.md.
- Don't reorder existing services without reason; append unless the brief dictates order.
- Don't add UI/copy at scaffold stage — structure only.
