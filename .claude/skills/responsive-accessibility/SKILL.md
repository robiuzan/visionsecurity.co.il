---
name: responsive-accessibility
description: Mobile-first responsive behaviour and WCAG 2.1 AA / Israeli Standard IS 5568 conformance — the measured contrast of every brand token and which combinations actually pass, keyboard operability of the dropdown, accordion, slider and lead form, tap targets, focus order under dir=rtl, the reduced-motion block that framer-motion does not read, and keeping the public accessibility statement truthful. Use when building UI or auditing conformance. Triggers: "accessibility", "נגישות", "WCAG", "IS 5568", "contrast", "keyboard navigation", "focus", "screen reader", "tap target", "responsive", "mobile layout", "prefers-reduced-motion".
---

# Responsive & accessibility

`app/legal/accessibility/page.tsx` is a **public declaration of conformance** with IS 5568 and WCAG.
In Israel an inaccurate statement is a legal exposure, not a content error. Keeping it true is part of
every UI change.

## Contrast — the measured numbers

Tokens from `app/globals.css`. Ratios computed, not estimated:

| Foreground               | Background | Ratio      | Verdict                         |
| ------------------------ | ---------- | ---------- | ------------------------------- |
| `primary` #0a2540        | white      | **15.5:1** | passes everything               |
| white                    | `primary`  | **15.5:1** | passes everything               |
| `slate-300`              | `primary`  | **10.5:1** | passes (Hero body copy)         |
| `accent` #06b6d4         | `primary`  | **6.3:1**  | passes AA                       |
| `accent-alt` #f59e0b     | `primary`  | **7.2:1**  | passes AA                       |
| `secondary` #1d75bd      | white      | **4.6:1**  | passes AA normal text, _barely_ |
| **`accent` #06b6d4**     | **white**  | **2.5:1**  | **FAILS**                       |
| **`accent-alt` #f59e0b** | **white**  | **2.2:1**  | **FAILS**                       |

**The rule that follows:** both `accent` and `accent-alt` are _surface_ colours — they work as button
or badge **backgrounds carrying dark navy text**. Neither is usable as **text on white**. So
`text-accent` is correct inside a dark band (the Hero) and a conformance failure on a light section.
Check every usage against its real background, not globally.

`secondary` at 4.6:1 passes for normal text but **fails the 3:1 non-text requirement margin** for thin
UI strokes at small sizes — don't use it for a 1px focus ring on white.

`components/ui/Button.tsx` documents its own ratio and is correct; use it rather than hand-rolling a
CTA.

## Mobile-first

Author the base styles for narrow screens; add `sm:` `md:` `lg:` upward. Never write a desktop layout
and walk it back with `max-*` breakpoints.

- `<main>` carries `pb-16 lg:pb-0` to clear `StickyContact`, which is mobile-only. Any new
  fixed-position element at the bottom must account for the same overlap.
- Test at 360px width. Hebrew headlines wrap differently from English — check for overflow at the
  narrowest breakpoint, especially where a Latin brand name sits inside a Hebrew line.
- Horizontal scroll at any breakpoint is a bug.

## Tap targets

**44×44 CSS px minimum** for anything interactive. The usual offenders are icon-only buttons, the
sticky contact bar, footer links in a dense column, and the accordion chevron. Padding counts toward
the target; a 16px icon in a 14px-padded button is fine.

## Keyboard

Every interactive surface must be reachable and operable without a pointer, with a **visible** focus
indicator. The four to check on this site:

| Component                         | Requirement                                                                                              |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `layout/Navbar` services dropdown | opens on focus (it uses `group-focus-within`), all items tabbable, Escape closes                         |
| `sections/FaqAccordion`           | `<button>` triggers with `aria-expanded` + `aria-controls`, Enter/Space toggle                           |
| `sections/BeforeAfterSlider`      | **must not be drag-only** — needs a focusable control with arrow-key operation, or it is a 2.1.1 failure |
| `forms/LeadForm`                  | logical order, labels tied to inputs, errors announced                                                   |

Focus order follows DOM order; under `dir="rtl"` that reads right-to-left visually. Don't reorder with
CSS in ways that desynchronise the two (a 1.3.2 / 2.4.3 failure).

The skip link in `app/layout.tsx:81-86` uses `focus:start-4`, which lands top-**right** in Hebrew —
correct. Keep `<main id="main">` as its target.

## Forms

`components/forms/LeadForm.tsx`:

- Every control has a programmatically associated `<label>` — placeholder text is not a label.
- Errors are associated via `aria-describedby`, and **not conveyed by colour alone** (3.3.1).
- The `bot_trap` honeypot must be hidden from assistive tech _and_ sight — `aria-hidden` plus
  `tabindex="-1"`, not just off-screen positioning, or a screen-reader user will fill it and be
  silently rejected.
- Submit result is announced via `aria-live`.
- **Known gap:** the failure branches tell the visitor to call but render no `tel:` link. A keyboard or
  screen-reader user hits a dead end. See `/conversion-cro`.

## Reduced motion — the trap

`app/globals.css` has a global block that zeroes CSS animation, transition and smooth scroll under
`prefers-reduced-motion: reduce`. **framer-motion does not read that block.** It animates via inline
styles in JS, which the CSS rule cannot reach.

So `components/ui/Reveal.tsx` and anything else using framer-motion must check `useReducedMotion()`
themselves and render the final state directly. The global CSS creates a false sense of coverage —
verify per component.

## RTL as accessibility

`lang="he"` and `dir="rtl"` on every emitted page. Latin and numeric runs — phone, email, URL, brand
names — get `dir="ltr"` so screen readers and the bidi algorithm don't reorder them. See `/hebrew-rtl`.

## Checklist

- [ ] Contrast checked **against the actual background**, using the table above.
- [ ] No `text-accent` or `text-accent-alt` on a light surface.
- [ ] Reachable and operable by keyboard, with visible focus.
- [ ] Tap targets ≥ 44×44.
- [ ] Motion components check `useReducedMotion()`.
- [ ] One `<h1>`, unbroken heading order, landmarks intact.
- [ ] No horizontal scroll at 360px.
- [ ] `app/legal/accessibility/page.tsx` is still true after this change.

Auditor: the `perf-a11y-auditor` agent.
