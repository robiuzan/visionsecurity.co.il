---
name: preflight
description: Run the full pre-flight quality gate for Vision Security — RTL guard + TypeScript typecheck + ESLint — and report pass/fail with concrete fixes. Use before proposing a change is done, before committing, or on request via /preflight.
---

# preflight — the quality gate

Runs the three checks that must pass before any change is "done" on this repo, then reports.
This is the same gate the git pre-commit hook enforces (RTL guard) plus type/lint safety.

## Steps

1. Run all three (independent — run and collect all results, don't stop at the first fail):

   ```bash
   npm run preflight    # scripts/preflight-rtl-check.mjs — bans physical RTL utilities
   npm run typecheck    # tsc --noEmit (strict, zero any)
   npm run lint         # next lint (core-web-vitals + typescript)
   ```

   Optional style check: `npm run format:check`.

2. **Report** a compact summary:

   ```
   preflight: ✓ / ✗
   RTL guard  : <pass | N violations>
   typecheck  : <pass | N errors>
   lint       : <pass | N problems>
   ```

3. **On failure**, list each problem as `file:line → cause → fix`, then apply the fixes
   (RTL: swap physical→logical utility; types: narrow instead of `any`; lint: follow the
   rule). Re-run until all three are green. Route RTL issues through ARCHITECT-RTL's rules,
   a11y/security issues through A11Y-SEC-AUDITOR.

## Notes

- The RTL guard only scans `app/`, `components/`, `content/` (`.tsx/.jsx/.ts/.css/.mdx`).
- Requires `node_modules` (run `npm install` first if typecheck/lint can't resolve).
- Don't "fix" lint by disabling rules or casting to `any` — fix the underlying cause.
