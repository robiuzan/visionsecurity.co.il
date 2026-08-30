# Accessibility and internationalization

Two subjects, one file, because on a Hebrew RTL site they are the same surface: direction, language
attributes, and reading order are simultaneously an i18n concern and an assistive-technology concern.

`perf-a11y-auditor` audits Part A. `/responsive-accessibility` carries the component playbook and
`/hebrew-rtl` the RTL rule set — **this file does not restate either.** Part B is new architecture and
is not covered anywhere else.

---

# Part A — Accessibility

## 1. Conformance target

**WCAG 2.1 Level AA + Israeli Standard IS 5568.**

This is not a nice-to-have. Israeli accessibility regulations apply to commercial websites, and
`app/legal/accessibility/page.tsx` **publicly declares conformance**. That declaration converts every
defect below from a quality issue into a legal exposure and a false trust claim
([eeat-and-trust.md](eeat-and-trust.md) §8).

> **The rule that follows from that:** if a known conformance defect is open, either fix it or amend
> the public statement. Never leave the statement claiming more than the site delivers.

## 2. Colour contrast — the measured table

Computed from the `@theme` tokens in `app/globals.css`, 2026-08-26. WCAG AA thresholds: **4.5:1**
body text, **3:1** large text (≥18.66px bold / ≥24px) and non-text UI.

| Foreground           | Background   | Ratio       | Body | Large | UI  |
| -------------------- | ------------ | ----------- | ---- | ----- | --- |
| `primary` #0a2540    | white        | **15.54:1** | ✅   | ✅    | ✅  |
| white                | `primary`    | **15.54:1** | ✅   | ✅    | ✅  |
| `secondary` #1d75bd  | white        | **4.85:1**  | ✅   | ✅    | ✅  |
| `accent` #06b6d4     | white        | **2.43:1**  | ❌   | ❌    | ❌  |
| `accent-alt` #f59e0b | white        | **2.15:1**  | ❌   | ❌    | ❌  |
| `primary`            | `accent`     | **6.40:1**  | ✅   | ✅    | ✅  |
| `primary`            | `accent-alt` | **7.23:1**  | ✅   | ✅    | ✅  |
| `accent`             | `primary`    | **6.40:1**  | ✅   | ✅    | ✅  |
| `accent-alt`         | `primary`    | **7.23:1**  | ✅   | ✅    | ✅  |
| `secondary`          | `primary`    | **3.20:1**  | ❌   | ✅    | ✅  |
| slate-600 #475569    | white        | **7.58:1**  | ✅   | ✅    | ✅  |
| slate-500 #64748b    | white        | **4.76:1**  | ✅   | ✅    | ✅  |
| slate-400 #94a3b8    | white        | **2.56:1**  | ❌   | ❌    | ❌  |
| red-600 #dc2626      | white        | **4.83:1**  | ✅   | ✅    | ✅  |

### Composite backgrounds — audited 2026-08-30

A flat-token table is not enough: several components put `text-accent` on a **translucent layer over
navy**, and those have to be composited before they can be judged. All measured, all passing:

| Foreground | Background                               | Ratio      | Where                             |
| ---------- | ---------------------------------------- | ---------- | --------------------------------- |
| `accent`   | `primary`                                | **6.40:1** | Navbar, Footer, icon squares      |
| `accent`   | `#07182b` (Hero gradient's darkest stop) | **7.36:1** | `Hero`                            |
| `accent`   | `bg-accent/15` over `primary`            | **4.88:1** | `FlagshipSpotlight` badge         |
| `accent`   | `bg-white/10` over `primary`             | **4.75:1** | `LeadCaptureSection` icon circles |
| `accent`   | `bg-white/5` over `primary`              | **5.56:1** | `FlagshipSpotlight` cards         |

**All 52 `text-accent` usages sit on navy or a navy-derived layer. None is on white.** The lowest is
4.75:1 — passing AA for body text with modest margin. Backlog §11.1 asked for exactly this audit; it
is done, and the rule below held everywhere without exception.

> Compositing formula, if you add a new translucent layer:
> `result = fg × alpha + bg × (1 − alpha)`, per channel, **before** computing the ratio. Judging
> `text-accent` on `bg-white/10` by the flat `accent`-on-`primary` number would have overstated it.

### The rules that fall out of this table

1. **`accent` and `accent-alt` are surface colours, never text colours on white.** The site's primary
   CTA is correctly `bg-accent text-primary` — **6.40:1, passing**. That pattern is the model; do not
   invert it.
2. **Never use `accent` or `accent-alt` for text, icons, borders or focus rings on a light
   background.** All three fail even the 3:1 non-text threshold.
3. **`secondary` on white (4.85:1) passes but has almost no margin.** Fine for links and body text;
   do not darken the background behind it.
4. **`secondary` on `primary` (3.20:1) fails for body text.** Large headings only.
5. **slate-400 is placeholder-only.** `placeholder:text-slate-400` in `LeadForm` is acceptable because
   placeholders are not the accessible name — every field has a real `<label>`. **Never use
   slate-400 for content, hints, or error text.**
6. **Every new colour pairing gets computed, not eyeballed.** The one-liner is in §6.

## 3. Component obligations

| Component           | Obligation                                                                    | Status                                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Skip link           | first focusable, visible on focus, Hebrew label, targets `#main`              | ✅                                                                                                                                     |
| `Navbar` dropdown   | keyboard operable, `Escape` closes, focus returns to trigger, `aria-expanded` | verify                                                                                                                                 |
| `FaqAccordion`      | buttons not divs, `aria-expanded`, `aria-controls`                            | verify                                                                                                                                 |
| `BeforeAfterSlider` | keyboard operable, **visible focus**, meaningful announced value              | ✅ 2026-08-30 — see the correction below                                                                                               |
| `LeadForm`          | every field labelled; `aria-invalid` + `aria-describedby` + `role="alert"`    | ✅                                                                                                                                     |
| `LeadForm` honeypot | `aria-hidden="true"` **and** `tabindex="-1"`                                  | ✅                                                                                                                                     |
| `Reveal`            | animation must honour `prefers-reduced-motion`                                | ✅ CSS transition since 2026-08-30 — the global block in `globals.css` now genuinely covers it, plus an explicit `[data-reveal]` reset |
| `StickyContact`     | ≥44px targets, `aria-label` on both actions, height reserved by `<main>`      | ✅                                                                                                                                     |
| Icons               | decorative → `aria-hidden="true"`; meaningful → accessible name               | ✅                                                                                                                                     |

### `BeforeAfterSlider` — the defect was real, the diagnosis was not

Backlog §11.3 recorded this as _"a drag-only control is a 2.1.1 failure — must be keyboard operable."_
**That was wrong.** The component was always a native `<input type="range">`, which is keyboard
operable for free — arrows, Home/End, PageUp/PageDown — and needs no ARIA slider pattern.

The actual defects, found on inspection 2026-08-30:

| Real issue                                                                                                                                                                | WCAG      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| `appearance-none` stripped the native thumb **and the browser's focus ring**, with no `focus-visible:` replacement — the only interactive element on the site without one | **2.4.7** |
| The visible hint read `גררו להשוואה` — "drag to compare" — instructing keyboard users to do the one thing they cannot                                                     | 3.3.2     |
| A bare `aria-label` on a range announces "50", which means nothing                                                                                                        | 4.1.2     |

Fixed by removing `appearance-none` (restoring the native thumb and focus ring, with
`accent-secondary` still colouring the control), adding an explicit `focus-visible:` ring to match
every other control, rewording the hint to `גררו או השתמשו במקשי החיצים`, and adding `aria-valuetext`
that announces the actual split.

> **The lesson:** "not keyboard operable" and "no visible focus" look identical in a written audit and
> are completely different defects. Open the component before fixing what a backlog row claims.

### The reduced-motion trap — closed 2026-08-30

`app/globals.css` has a global `prefers-reduced-motion` block. **A CSS rule cannot reach an animation
driven by inline JS styles**, which is how framer-motion worked. For as long as `Reveal` used it, that
block created a **false sense of coverage**: it looked like site-wide protection and covered nothing
in the one component that animated.

**Resolved by removing framer-motion.** `Reveal` is now a CSS transition toggled by
`IntersectionObserver`, so the global block genuinely applies, and `globals.css` adds an explicit
`[data-reveal] { opacity: 1 !important; transform: none !important }` reset under the same media
query so no element can be left mid-transition.

> **The rule that survives:** a JS-driven animation library must opt into `prefers-reduced-motion`
> itself, and nothing in CSS will tell you when it hasn't. That is a standing argument against adding
> one back — see [performance-guidelines.md](performance-guidelines.md) §6.

## 4. ARIA doctrine

1. **No ARIA is better than bad ARIA.** A `<button>` beats a `<div role="button">` every time.
2. Use native elements first: `<button>`, `<a href>`, `<label>`, `<fieldset>`, `<nav>`, `<main>`.
3. Never `aria-label` an element that already has correct visible text — you replace the accessible
   name, and a voice-control user saying the visible word then fails to activate it.
4. `aria-hidden` on a focusable element is a defect. If it is hidden, it is also `tabindex="-1"`.
5. Live regions only for genuinely async updates. `role="alert"` on form errors is correct;
   `role="alert"` on static content is noise.
6. **Landmarks:** one `<main>`, one `<header>`, one `<footer>` per page. Multiple `<nav>` elements
   each get a distinguishing `aria-label`.

## 5. Structure, keyboard and forms

- **One `<h1>` per page.** No skipped heading levels. Headings describe structure, never style.
- **Every interactive element reachable by keyboard**, in a logical order, with a **visible** focus
  indicator. Never `outline: none` without a replacement that meets 3:1 against its background.
- **Focus order under `dir="rtl"` follows DOM order, not visual order.** A CSS `order` or
  `flex-row-reverse` that changes visual sequence without changing DOM sequence desynchronises the
  two — a WCAG 1.3.2 failure that is invisible in a screenshot. This is the single most common RTL
  accessibility bug.
- **Tap targets ≥44×44 CSS px** with ≥8px separation.
- Every input has a real `<label for>`. Placeholders are never labels.
- `autoComplete`, `inputMode` and `type` set correctly — `type="tel" inputMode="tel"` on phone.
- Errors are in Hebrew, specific, programmatically associated, and announced.

## 6. Audit protocol

Automated tooling catches roughly a third of WCAG failures. The manual passes are not optional.

```bash
# 1. Automated — axe DevTools or Lighthouse a11y, every template (not just the homepage)

# 2. Keyboard only. Unplug the mouse. Every route, every interactive element.
#    Watch for: focus traps, invisible focus, order that contradicts the visual RTL layout.

# 3. Screen reader — NVDA + Chrome with Hebrew voice. Verify:
#    lang="he" announces correctly; form errors are announced; the accordion states are read.

# 4. Zoom to 200% and 400%. No horizontal scroll, no clipped content, no overlap.

# 5. prefers-reduced-motion: reduce — confirm framer-motion actually stops.

# 6. Contrast for any new pairing:
node -e "const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255),l=c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4),L=x=>{const[r,g,b]=h(x).map(l);return .2126*r+.7152*g+.0722*b},f='#06b6d4',b='#0a2540',a=L(f),c=L(b);console.log(((Math.max(a,c)+.05)/(Math.min(a,c)+.05)).toFixed(2))"
```

---

# Part B — Internationalization

## 7. Where the site stands today

**Single locale. Hebrew only.** There is no i18n layer, and that is currently the correct design —
the customer base is Israeli, the copy is Hebrew, and a half-built English site would be worse than
none.

| Concern         | Today                                                              |
| --------------- | ------------------------------------------------------------------ |
| `lang` / `dir`  | `<html lang="he" dir="rtl">` from `SITE.languageCode` / `SITE.dir` |
| Locale          | `he-IL` from the manifest                                          |
| OG locale       | `he_IL`                                                            |
| Routing         | none — no locale segment                                           |
| `hreflang`      | none — correct, since there is one locale                          |
| Strings         | Hebrew literals inline in JSX and in `data/*.ts`                   |
| English surface | `public/llms.txt` only, and deliberately so                        |

**`public/llms.txt` being English is intentional and is not an i18n feature.** It is a machine-facing
entity summary aimed at English-primary language models. Do not treat it as the start of an English
site, and do not "translate it to Hebrew for consistency."

## 8. The constraint that shapes any bilingual plan

`output: "export"` forbids middleware. **Therefore:**

- ❌ No `Accept-Language` negotiation.
- ❌ No IP-based locale routing.
- ❌ No cookie-based locale redirect at the server.
- ❌ `next-intl` / `next-i18next` middleware-based routing does not work here.
- ✅ **Path-prefixed locales, statically generated** — the only architecture compatible with the
  platform, and also the one search engines handle best.

Any redirect (e.g. `/` → `/en/` for English browsers) must be a **`public/_redirects` rule at the
Cloudflare edge**, and it must never be applied to crawlers or to the canonical Hebrew URL.

## 9. The recommended architecture — if and when English ships

**Hebrew stays at the root.** Do not move it to `/he/`. It is the primary market, it holds all
existing equity, and every indexed URL would break.

```
/                          he-IL   (default, rtl)   ← unchanged
/services/cctv/            he-IL
/en/                       en      (ltr)
/en/services/cctv/         en
```

### The contract

1. **`lang` and `dir` derive from the route's locale, not from `SITE.dir`.** `lib/site.ts` must expose
   a locale map; `app/layout.tsx` must read the active locale rather than a constant. This is the
   first refactor and nothing else can proceed without it.
2. **Reciprocal `hreflang` on every page in every locale**, plus `x-default` → the Hebrew URL:
   ```html
   <link rel="alternate" hreflang="he-IL" href="https://visionsecurity.co.il/services/cctv/" />
   <link rel="alternate" hreflang="en" href="https://visionsecurity.co.il/en/services/cctv/" />
   <link rel="alternate" hreflang="x-default" href="https://visionsecurity.co.il/services/cctv/" />
   ```
   Non-reciprocal `hreflang` is ignored by Google. Both directions or neither.
3. **Canonicals stay self-referencing per locale.** An English page canonicalising to its Hebrew
   counterpart deindexes the English page — that is the classic way this gets broken.
4. **`app/sitemap.ts` emits every locale variant.** Its `staticPaths` array is hand-maintained, so a
   new locale is a manual addition and a silent omission is likely. Sitemap-vs-export parity is
   already gated; extend the assertion to cover locale counts.
5. **JSON-LD `inLanguage` per locale.** One `LocalBusiness` node, `@id`-shared across locales — the
   business is one entity regardless of page language. Only `WebPage`/`Article` nodes vary.
6. **Slugs stay English in both locales.** They already are. Do not transliterate.

### Strings

The prerequisite refactor: **Hebrew literals must move out of JSX** before a second locale is
possible. Target shape —

```ts
// data/i18n/he.ts, data/i18n/en.ts — same keys, type-checked against a shared shape
export const he = { nav: { services: "שירותים" /* … */ } } as const;
```

`data/*.ts` (services, cities, solutions, guides, faqs) becomes locale-keyed. This is a large,
mechanical, low-risk refactor and it is the bulk of the work.

### Direction

- `dir` on `<html>` from the locale.
- **Logical Tailwind utilities keep working unchanged in both directions.** `ps-*`/`pe-*`,
  `ms-*`/`me-*`, `start-*`/`end-*` flip automatically. This is why the RTL guard's ban on physical
  utilities matters beyond RTL correctness: **it is what makes bilingual possible at all.** A codebase
  full of `pl-4` would need a rewrite; this one needs none.
- **LTR islands work both ways.** In Hebrew: phone, email, URLs, model numbers get `dir="ltr"`. In
  English: any embedded Hebrew (the brand name, an address) gets `dir="rtl"`.
- Never mirror: logos, photographs, technical diagrams, media controls, or anything representing
  physical reality (a camera's field of view).

## 10. The decision gate

**Do not build English until all of these are true.** Half a bilingual site is worse than a whole
monolingual one.

- [ ] There is a real, identified English-speaking customer segment — not a hypothesis.
- [ ] Someone will **maintain** the English copy. An English site that drifts stale is a trust defect
      and a duplicate-content liability.
- [ ] Translations are human, by a person who knows the trade vocabulary. Machine-translated Hebrew
      technical copy reads as untrustworthy in a category built on trust.
- [ ] `/about/` clears its word floor in Hebrew first. Do not translate a page that fails its own bar.
- [ ] The string-extraction refactor (§9) is complete and shipped **without** a second locale, proving
      the Hebrew site is unaffected.

**Partial launch is not an option.** If a route exists in Hebrew, it exists in English, or English
does not launch. A locale with missing routes generates 404s from `hreflang` and self-inflicted
crawl waste.

## 11. Acceptance checklist

**Accessibility**

- [ ] Every new colour pairing computed against its **real** background and passing.
- [ ] Full keyboard pass on every changed template; focus visible throughout.
- [ ] Focus order matches visual order under `dir="rtl"`.
- [ ] Any animation is a CSS transition/animation, so the global reduced-motion block reaches it. A JS-driven animation library must opt in explicitly — that gap is why framer-motion was removed.
- [ ] One `<h1>`, no skipped levels, landmarks correct.
- [ ] Tap targets ≥44px.
- [ ] Form fields labelled; errors associated and announced.
- [ ] `app/legal/accessibility/page.tsx` is still **true**.

**i18n**

- [ ] `lang`/`dir` derived from the route locale, not hardcoded.
- [ ] Reciprocal `hreflang` + `x-default` on every page.
- [ ] Self-referencing canonical per locale.
- [ ] Sitemap covers every locale variant; parity asserted.
- [ ] No physical direction utilities anywhere (the guard enforces `app/`, `components/`, `content/` —
      **`lib/` and `data/` are blind spots and must be reviewed by eye**).
- [ ] LTR/RTL islands correct in both directions.
