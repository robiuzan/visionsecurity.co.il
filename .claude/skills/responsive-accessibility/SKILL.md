---
name: responsive-accessibility
description: Mobile-first responsive behaviour and WCAG 2.1 AA / Israeli Standard IS 5568 conformance — the measured contrast of every brand token and which combinations actually pass, keyboard operability of the dropdown, the native details/summary accordion and the lead form, the 44px tap-target floor, focus order under dir=rtl, the global reduced-motion block (which covers Reveal's CSS transition), today's axe-clean state and the one known gap (the services dropdown), and keeping the public accessibility statement truthful. Use when building UI or auditing conformance. Triggers: "accessibility", "נגישות", "WCAG", "IS 5568", "contrast", "keyboard navigation", "focus", "screen reader", "tap target", "responsive", "mobile layout", "prefers-reduced-motion".
---

# Responsive & accessibility

`app/legal/accessibility/page.tsx` is a **public declaration of conformance** with IS 5568 and WCAG.
In Israel an inaccurate statement is a legal exposure, not a content error. Keeping it true is part of
every UI change.

## Where it stands — 2026-11-14

- **axe-core 4.10, WCAG 2.1 A/AA, all 49 routes at 375 px and 1366 px: 0 violations.** The run
  before the 2026-11-14 fixes had three: `color-contrast` on `/` (the trust bar's slate-400 brand
  label and names, 2.63:1), `list`/`listitem` on `/` and `/construction/` (a `<div>` from `Reveal`
  between a list and its items), and `scrollable-region-focusable` on the ten guides at 375 px (the
  table scroll box). How to re-run it: `/qa-build-gate` §11. No gate runs axe.
- **Fixed on 2026-11-14:** the trust bar's label and brand names are slate-500; the lead form's
  placeholders and field borders are slate-500 (borders are held to WCAG 1.4.11, 3:1); a focused
  field shows the secondary border plus a solid 2px secondary ring (4.85:1); an invalid field a
  red-600 border plus `ring-1` (4.77:1, the error text's colour); `Reveal` takes `as="li"` so
  animated list items stay real `<li>`s; the guide tables' scroll box is a focusable, labelled
  region with a visible focus ring; every `outline-none` is `outline-hidden`, so focus stays visible
  in forced-colours mode; link chips and several text links carry `min-h-11` (44 px).
- **Known gap, not fixed:** the desktop «שירותים» dropdown (`components/layout/Navbar.tsx:68-91`)
  cannot be dismissed with Escape and has no `aria-expanded` — a WCAG 2.1 SC 1.4.13 failure that
  predates the 2026-11-14 fixes. The public statement claims WCAG 2.0 AA, which has no 1.4.13, so it
  stays true; the project's own target is 2.1 AA. Follow-up: a disclosure button
  (`aria-expanded` + `aria-controls`) beside the «שירותים» link that toggles the panel, with Escape
  closing it and returning focus to the button.

## Contrast — the measured numbers

Tokens from `app/globals.css`; slate values as Tailwind v4 renders them. Ratios computed, not
estimated:

| Foreground               | Background | Ratio      | Verdict                                                      |
| ------------------------ | ---------- | ---------- | ------------------------------------------------------------ |
| `primary` #0a2540        | white      | **15.5:1** | passes everything                                            |
| white                    | `primary`  | **15.5:1** | passes everything                                            |
| `slate-300`              | `primary`  | **10.5:1** | passes (Hero body copy)                                      |
| `accent` #06b6d4         | `primary`  | **6.4:1**  | passes AA                                                    |
| `accent-alt` #f59e0b     | `primary`  | **7.2:1**  | passes AA                                                    |
| `secondary` #1d75bd      | white      | **4.85:1** | passes AA normal text, _barely_                              |
| slate-500                | white      | **4.76:1** | passes AA (placeholders, borders, the trust bar's brand row) |
| **slate-400**            | **white**  | **2.63:1** | **FAILS** — removed from light surfaces 2026-11-14           |
| **`accent` #06b6d4**     | **white**  | **2.4:1**  | **FAILS**                                                    |
| **`accent-alt` #f59e0b** | **white**  | **2.15:1** | **FAILS**                                                    |

**The rule that follows:** both `accent` and `accent-alt` are _surface_ colours — they work as button
or badge **backgrounds carrying dark navy text**. Neither is usable as **text on white**. So
`text-accent` is correct inside a dark band (the Hero) and a conformance failure on a light section.
Check every usage against its real background, not globally.

`secondary` at 4.85:1 passes for normal text and clears the 3:1 non-text minimum (WCAG 1.4.11), but
with little margin — don't use it for a 1px focus ring on white. The lead form's focused field pairs
the secondary border with a solid 2px secondary ring, a 3px edge.

`components/ui/Button.tsx` documents its own ratio and is correct; use it rather than hand-rolling a
CTA.

## Mobile-first

Author the base styles for narrow screens; add `sm:` `md:` `lg:` upward. Never write a desktop layout
and walk it back with `max-*` breakpoints.

- `<main>` carries `pb-16 lg:pb-0` to clear `StickyContact`'s call bar, which shows below `lg`
  only (on desktop the component is a 56px floating WhatsApp button that needs no reserved space).
  Any new fixed-position element at the bottom must account for the same overlap.
- Test at 360px width. Hebrew headlines wrap differently from English — check for overflow at the
  narrowest breakpoint, especially where a Latin brand name sits inside a Hebrew line.
- Horizontal scroll at any breakpoint is a bug.

## Tap targets

**44×44 CSS px minimum** for anything interactive, 8px apart (the house floor,
`docs/accessibility-and-i18n.md` §5). The usual offenders are icon-only buttons, the sticky contact
bar, footer links in a dense column, and the accordion chevron. Padding counts toward the target; a
16px icon in a 14px-padded button is fine. The house pattern for a text link or chip is
`inline-flex min-h-11 items-center`, as on the link chips, the homepage's FAQ and guide links, the
guides' «מדריכים נוספים» list and the `/pricing/` «לעמוד …» links.

Still under the floor, measured at 375 px on 2026-11-14 and left for one site-wide pass:
`ButtonLink` `size="md"` (40px tall — `components/ui/Button.tsx:12`), the mobile-menu toggle
(40×40, `components/layout/Navbar.tsx:121`), the mobile menu's service links and the solution
pages' sidebar service links (36px), and the footer's service links (about 21px). Changing
`ButtonLink` `md` resizes every `md` button on the site.

## Keyboard

Every interactive surface must be reachable and operable without a pointer, with a **visible** focus
indicator. The three to check on this site:

| Component                         | Requirement                                                                                                      | State (2026-11-14)                                                    |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `layout/Navbar` services dropdown | opens on focus (it uses `group-focus-within`), all items tabbable, Escape closes                                 | ❌ Escape does not close it; no `aria-expanded` — the known gap above |
| `sections/FaqAccordion`           | native `<details>`/`<summary>` (`FaqAccordion.tsx:10`): keyboard-operable, open state exposed natively — keep it | ✅                                                                    |
| `forms/LeadForm`                  | logical order, labels tied to inputs, errors announced                                                           | ✅                                                                    |

Two more keyboard surfaces: the guide tables' scroll box is a `role="region"` with an `aria-label`
(the section heading) and `tabIndex={0}`, so a keyboard user can scroll it, with a visible ring
(`app/guides/[slug]/page.tsx:101-106`); and every focus style uses `focus:outline-hidden` /
`focus-visible:outline-hidden` with a ring, never `outline-none`, so forced-colours mode still shows
focus.

Focus order follows DOM order; under `dir="rtl"` that reads right-to-left visually. Don't reorder with
CSS in ways that desynchronise the two (a 1.3.2 / 2.4.3 failure).

The skip link in `app/layout.tsx:91-96` uses `focus:start-4`, which lands top-**right** in Hebrew —
correct. Keep `<main id="main">` as its target.

## Forms

`components/forms/LeadForm.tsx`:

- Every control has a programmatically associated `<label>` — placeholder text is not a label.
- Errors are associated via `aria-describedby` and `aria-invalid`, and **not conveyed by colour
  alone** (3.3.1): each carries a text message, and an invalid field a red-600 border plus `ring-1`.
- Field states (2026-11-14): placeholders and resting borders slate-500 (4.76:1; the border is held
  to WCAG 1.4.11); focus = the secondary border plus a solid 2px secondary ring; an error =
  red-600, the error text's colour. Do not lighten any of them back.
- The `bot_trap` honeypot must be hidden from assistive tech _and_ sight — `aria-hidden` plus
  `tabindex="-1"`, not just off-screen positioning, or a screen-reader user will fill it and be
  silently rejected.
- Errors are announced through `role="alert"` (each field error and the send-failure box); a
  confirmed send navigates to `/contact/thank-you/`.
- The send-failure box offers a `tel:` link and a WhatsApp link (since 2026-08-17), so a keyboard or
  screen-reader user is never left at a dead end. See `/conversion-cro`.
- The «מדיניות הפרטיות» link under the submit button is 44px tall and opens in a new tab, announced
  by a visually hidden «(נפתח בלשונית חדשה)», because a same-tab visit remounts the form empty.

## Reduced motion

`app/globals.css:97-112` has a global block that zeroes CSS animation, transition and smooth scroll
under `prefers-reduced-motion: reduce`, and forces every `[data-reveal]` to its final state.

Since 2026-08-30 that block genuinely covers the site's motion: `components/ui/Reveal.tsx` is an
IntersectionObserver plus a CSS transition, and framer-motion — which animated through inline JS
styles the CSS rule could not reach — is gone. The live kit has its own reduced-motion block. Keep
any new motion in CSS so the global block reaches it; anything driven from JS must check
`matchMedia("(prefers-reduced-motion: reduce)")` itself and render the final state directly.

## RTL as accessibility

`lang="he"` and `dir="rtl"` on every emitted page. Latin and numeric runs — phone, email, URL, brand
names — get `dir="ltr"` so screen readers and the bidi algorithm don't reorder them. See `/hebrew-rtl`.

## Checklist

- [ ] Contrast checked **against the actual background**, using the table above.
- [ ] No `text-accent` or `text-accent-alt` on a light surface.
- [ ] Reachable and operable by keyboard, with visible focus.
- [ ] Tap targets ≥ 44×44 (`min-h-11` on text links and chips).
- [ ] Motion is CSS the global reduced-motion block covers, or checks `prefers-reduced-motion` itself.
- [ ] A list item that animates is `<Reveal as="li">` — never a `<div>` between a list and its items.
- [ ] A horizontal scroll box is focusable, named and shows its focus.
- [ ] One `<h1>`, unbroken heading order, landmarks intact.
- [ ] No horizontal scroll at 360px.
- [ ] `app/legal/accessibility/page.tsx` is still true after this change.
- [ ] For a change to colours, lists, focus styles or scroll boxes: the optional axe pass
      (`/qa-build-gate` §11) still finds 0 violations.

Auditor: the `perf-a11y-auditor` agent.
