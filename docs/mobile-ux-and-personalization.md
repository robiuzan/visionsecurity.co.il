# Mobile UX and personalization

Mobile is not a breakpoint on this site — it is the primary surface and the one where the money is.
This file covers thumb-zone layout under RTL, the sticky conversion bar, mobile form behaviour, and
an honest treatment of what personalization a static export can and cannot do.

`/responsive-accessibility` carries the conformance rules; `/conversion-cro` carries the funnel
doctrine. This file is the mobile-specific layer above both.

---

## 1. Why mobile is the whole game here

A person searching "מצלמות אבטחה תל אביב" is on a phone. A contractor checking an installer between
site visits is on a phone. The conversion is a **phone call**, made from the device the search
happened on.

**Design mobile-first and let desktop inherit.** Tailwind's unprefixed utilities are the mobile
layout; `sm:`/`md:`/`lg:` are the enhancement. That is already the house rule — this file explains
what to do inside it.

Test devices, in priority order: **360×640** (the realistic Android floor), 390×844 (iPhone),
**320×568** (the absolute floor — nothing may break or scroll horizontally here).

---

## 2. The thumb zone — and why RTL changes it

One-handed phone use divides the screen into three bands. **On an RTL site the horizontal bias is
mirrored, because the majority right-handed grip is unchanged but the reading direction is not.**

```
┌─────────────────────────┐
│   HARD  (stretch)       │  ← top ~25%: logo, H1, hero image
│                         │     never put a primary action here
├─────────────────────────┤
│   OK    (reach)         │  ← middle ~40%: content, secondary CTAs
│                         │
├─────────────────────────┤
│   EASY  (natural)       │  ← bottom ~35%: PRIMARY ACTIONS LIVE HERE
│                         │     the sticky bar occupies this band
└─────────────────────────┘
```

### The rules

1. **Primary conversion actions belong in the bottom third.** This is why `StickyContact` is fixed to
   the bottom and why that is the right decision.
2. **The top-of-page CTA is a secondary affordance**, not the primary one. It exists so the page
   states its offer immediately — the sticky bar is what people actually tap.
3. **Under `dir="rtl"`, the natural-reach horizontal zone shifts.** For a right-handed user the easy
   arc still favours the screen's right side, but the eye enters from the right. The result is that
   the **first-read position and the easy-tap position coincide on the right** — which is an RTL
   advantage. Put the highest-intent action (call) on the right of a two-up bar.
4. **`StickyContact` does exactly this:** call (`bg-primary`) first in DOM order → renders right under
   RTL; WhatsApp (`bg-accent`) second → renders left. That ordering is deliberate. Do not reorder it,
   and do not add `flex-row-reverse` to "fix" it.
5. **Never put a destructive or dead-end action in the easy zone.** No "clear form", no dismissive
   close button where the thumb rests.

---

## 3. The sticky conversion bar

`components/layout/StickyContact.tsx` — below `lg`, two actions, full width, `grid-cols-2`,
`lg:hidden`. On `lg` and up the same component renders a floating WhatsApp button instead (since
2026-08-30, below).

### What it gets right

- Call + WhatsApp, the two highest-converting channels, always one tap away.
- `py-3.5` plus text yields a target comfortably above 44px.
- `aria-label` on both actions, including the phone number on the call action.
- `data-cta="sticky-call"` / `sticky-whatsapp` — measurable.
- **`<main>` carries `pb-16 lg:pb-0`**, reserving the bar's height so it never covers content. This
  pairing is load-bearing: change the bar's height and you must change that padding, or the last
  element on every page gets obscured.

### The desktop hole — closed 2026-08-30

Until 2026-08-30, **`lg:hidden` left desktop with no persistent WhatsApp affordance at all**:
desktop users who prefer messaging had to scroll to the footer or find an inline CTA. Three options
were weighed, in this order of preference:

1. A compact desktop variant — a small fixed WhatsApp button in the bottom-start corner. Low risk,
   closes the hole.
2. A persistent header CTA on desktop that includes WhatsApp alongside the phone number.
3. Accept the gap deliberately and record the decision. (Defensible: desktop users convert by phone
   at a higher rate. But it should be a decision, not an oversight.)

**Option 1 shipped, in the bottom-end corner** rather than the start one: a 56px floating button,
`end-6 bottom-6` (bottom-left under RTL, clear of the reading entry point on the right), shown from
`lg` up, `data-cta="desktop-whatsapp"` — on all 49 pages (2026-11-14). The navbar's phone CTA stays
the primary desktop action.

### Rules for any change

- **Two actions maximum.** A third makes each target smaller and the choice slower.
- **Never add a form, a chat widget, or a dismissible promo to this bar.** It has one job.
- Never let it exceed ~64px tall — beyond that it eats content on a 640px-tall viewport.
- If it becomes dismissible, the dismissal must persist, and the call CTA must remain reachable.

---

## 4. Touch targets and spacing

| Element                 | Minimum                  | Note                                |
| ----------------------- | ------------------------ | ----------------------------------- |
| Any tappable element    | 44×44 CSS px             | WCAG 2.5.5 / IS 5568                |
| Primary CTA             | 48px tall                | comfortable, not just conformant    |
| Spacing between targets | 8px                      | prevents mis-taps                   |
| Form inputs             | 44px tall, **16px font** | see §5 — this one is not cosmetic   |
| Nav items (mobile)      | 48px tall                | menu rows are frequently mis-tapped |

**Padding counts toward the target.** A 20px icon inside a `p-3` button is a 44px target. Check the
rendered box, not the glyph.

---

## 5. Mobile forms

The lead form is the conversion target. On mobile it is also the highest-friction step, and small
details dominate.

| Attribute                                  | Why                                                                                                                                                                                     |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type="tel" inputMode="tel"`               | numeric keypad — the single biggest mobile form win                                                                                                                                     |
| `autoComplete="name"` / `"tel"`            | one-tap autofill                                                                                                                                                                        |
| **font-size ≥ 16px on inputs**             | **iOS Safari auto-zooms on focus below 16px, and does not zoom back out.** The page is then stuck scaled and horizontally scrollable. This is a layout bug that presents as a form bug. |
| `dir="ltr"` on the phone field             | digits type left-to-right inside an RTL page                                                                                                                                            |
| Real `<label>`, never placeholder-as-label | placeholders vanish on focus, exactly when they are needed                                                                                                                              |
| Validate on submit, not keystroke          | keystroke validation on a half-typed phone number is hostile                                                                                                                            |
| Errors adjacent to the field               | not in a summary at the top the user has scrolled past                                                                                                                                  |

**Keep the field count at four.** Name and phone required, service and message optional. Each added
required field measurably costs mobile conversions, and this business closes on a callback anyway.

> **Status 2026-11-14 — the 16px rule is not met.** `LeadForm`'s fields are `text-sm` (14px), and
> `app/globals.css` sets no input size, so iOS Safari zooms in on focus. The other rows hold: the
> phone field is `type="tel" inputMode="tel" autoComplete="tel" dir="ltr"`, every field has a real
> `<label>`, errors sit under their field, validation runs on submit, and the fields are about 46px
> tall. An open follow-up, not fixed.

---

## 6. Mobile navigation

- Hamburger opens a full-screen or near-full-screen panel — not a cramped dropdown.
- Close control in the **top-end** corner (top-left under RTL), where the reach is easiest for the
  free hand.
- `Escape` closes it; focus returns to the trigger; focus is trapped while open; background scroll is
  locked.
- Every silo hub appears in the mobile menu. **The mobile menu is not a reduced version of the desktop
  nav** — a route missing there is an orphan for the majority of traffic.
- Call and WhatsApp appear **inside** the menu as well, not only in the sticky bar.

> **Status 2026-11-14** (read from `components/layout/Navbar.tsx`). The menu opens as a panel under
> the sticky header. Its toggle carries `aria-expanded` + `aria-controls` and sits top-left under
> RTL, and the menu closes on a route change. **Not yet met:** `Escape` to close, the focus trap and
> the return of focus, the background scroll lock, and WhatsApp inside the menu (it carries call
> only). Two hubs are also missing: `NAV_LINKS` lists neither `/solutions/` nor `/guides/`, though
> the footer links both. Open follow-ups, not fixed.

---

## 7. Personalization — what is actually possible here

This section exists because personalization is where a static site gets quietly broken, and because
the honest answer differs sharply from the marketing answer.

### The platform reality

`output: "export"` means **every HTML file is generated at build time and served identically to every
visitor.** There is no server, no middleware, no request-time rendering. Consequences:

- ❌ No server-side geolocation.
- ❌ No request-time content variation.
- ❌ No A/B test that changes server-rendered HTML.
- ✅ Build-time variation (one page per city) — already the strategy.
- ⚠️ Client-side variation after hydration — possible, and costly.
- ⚠️ Edge variation via Cloudflare — possible, and the only real geo option.

### The four tiers

| Tier | Mechanism                        | CWV cost  | SEO risk | Verdict for this site                        |
| ---- | -------------------------------- | --------- | -------- | -------------------------------------------- |
| 0    | None — one page for everyone     | zero      | zero     | **the default; justify departures**          |
| 1    | Build-time (city/solution pages) | zero      | zero     | **the strategy already in use**              |
| 2    | Client-side after hydration      | CLS + INP | medium   | below the fold only, never indexable content |
| 3    | Cloudflare edge (Worker/Snippet) | low       | **high** | only with strict guards; see below           |

### Tier 1 is the answer, and it already exists

**Ten city pages _are_ the geo-personalization layer.** A user in רמת גן who searches
"מצלמות אבטחה רמת גן" lands on a page written for רמת גן — statically, cacheably, indexably, with
zero JavaScript and zero cloaking risk.

> **Investing in the depth of those pages beats any runtime personalization feature, at a fraction of
> the risk.** A city page that passes the doorway test outperforms a geo-IP banner that says
> "שירות ברמת גן" over generic copy — and Google can actually rank the former.

### Tier 2 — client-side, with hard limits

Permissible only when **all** of these hold:

1. **Below the fold.** Nothing above the fold changes after hydration — that is a direct CLS hit on
   the LCP element.
2. **Space reserved.** The container has its final dimensions before the swap. No layout shift, ever.
3. **Not indexable content.** Crawlers see the static HTML. If personalized text is the content you
   want ranked, you have shipped an empty page to Google.
4. **Degrades to something correct.** JS off, or the API failing, leaves a valid page.
5. **No PII in `dataLayer`** as a side effect.

> **The announcement bar is not a Tier 2 swap** (2026-10-11, fleet live-kit, CLAUDE.md §14). It
> sits above the fold, but nothing changes it after hydration: every line is in the static HTML,
> and an inline `<head>` script picks one by the clock **before first paint** — no layout shift.
> It varies by date, never by visitor; it is `data-nosnippet`; with JS off a desktop shows the
> evergreen line and a phone shows no bar. The seasonal card is a closed `<dialog>` opened in the
> top layer, so it moves no layout either. Owner decision 2026-10-11: the card is allowed on the
> pilot's rules (see [ux-cro-security.md](ux-cro-security.md) §6).

Reasonable uses: a "recently viewed service" strip, remembering a chosen service in the form select,
a returning-visitor nudge. **Unreasonable uses:** the H1, the hero copy, NAP, prices, the phone number.

### Tier 3 — edge geolocation, and why it is dangerous

Cloudflare exposes `request.cf.city` / `.country` and can rewrite HTML at the edge. It is genuinely
available, and it is the only way to vary content by real location. **The risk is cloaking.**

Googlebot crawls from US IPs. If the edge serves different content by geography, **Googlebot sees the
US variant** — and if that variant differs materially from what Israeli users see, that is cloaking,
which carries manual-action risk.

**Hard guards if Tier 3 is ever used:**

- ✅ Vary only **non-indexable** elements: a phone-number format, a business-hours notice, a
  currency hint.
- ❌ **Never** vary the `<title>`, `<h1>`, canonical, body copy, or JSON-LD.
- ✅ `Vary` header set correctly, and cache keys segmented, or Cloudflare will serve one visitor's
  variant to everyone.
- ✅ Verify by fetching as Googlebot from a US IP and diffing against the Israeli response. If they
  differ in indexable content, **stop**.

### Browser geolocation API — currently denied, deliberately

`public/_headers` sets `Permissions-Policy: geolocation=(), microphone=(), camera=()`.

**Any geolocation feature requires amending that header.** Treat that as a deliberate decision with
three costs, not a checkbox:

1. It weakens a security header that currently denies a whole capability class.
2. It triggers a browser permission prompt — high friction, low grant rate, and it reads as intrusive
   on a security-company website of all places.
3. Under Israeli privacy law, location is personal data. It needs a lawful basis, a privacy-policy
   disclosure, and it must never enter `dataLayer`.

**Recommendation: do not.** The value is a marginally better city guess; the cost is a permission
prompt, a weaker header, and a privacy obligation. Tier 1 already solves the problem better.

### The line that must not be crossed

> **Never personalize NAP.** The phone number, business name, hours and coverage are identical for
> every visitor, in the HTML, in the JSON-LD, and in every citation off-site. NAP consistency is a
> load-bearing local-SEO signal; a personalized phone number (a call-tracking number, most commonly)
> breaks it site-wide.
>
> If call tracking is ever needed, use **one** number consistently, or GTM-based dynamic number
> insertion that leaves the HTML and schema untouched — and understand that even that carries risk.

---

## 8. Acceptance checklist

- [ ] Renders correctly at 320px, 360px, 390px. No horizontal scroll at any of them.
- [ ] Primary actions reachable in the bottom third one-handed.
- [ ] Sticky bar visible, unobstructed, and its height reserved by `<main>`'s padding.
- [ ] Call action on the right under RTL (first in DOM order).
- [ ] All tap targets ≥44px with ≥8px separation.
- [ ] Form inputs ≥16px font (**iOS zoom check**), correct `inputMode`/`autoComplete`.
- [ ] Mobile menu contains every silo hub, plus call and WhatsApp.
- [ ] `Escape` closes the menu; focus trapped while open; focus returns to trigger.
- [ ] No personalization above the fold; nothing indexable varies by visitor.
- [ ] NAP identical for every visitor, in HTML and in JSON-LD.
- [ ] No new `Permissions-Policy` grant without a recorded decision.
