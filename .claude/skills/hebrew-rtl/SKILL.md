---
name: hebrew-rtl
description: The RTL and Hebrew-localization rule set for this site — the logical Tailwind utilities that are mandatory, the exact physical ones the pre-flight guard rejects (and the three places it runs), letting dir="rtl" mirror flex and grid, LTR islands for phone/email/URL, Hebrew גרש and גרשיים, Israeli number and date formats, and the lib/ and data/ blind spot the guard does not cover. Use whenever writing or reviewing markup, CSS or Hebrew copy. Triggers: "RTL", "the layout is mirrored", "logical properties", "ps- vs pl-", "preflight failed", "הכיווניות שבורה", "Hebrew formatting", "why is my padding on the wrong side".
---

# Hebrew & RTL

`<html lang="he" dir="rtl">` is set in `app/layout.tsx:64-66` from `SITE.languageCode` / `SITE.dir`.
Do not remove it, and do not add a competing `dir` anywhere else.

## The hard rule

**Horizontal spacing and positioning use logical utilities only.** Physical ones are banned and the
ban is mechanically enforced — this is not a style preference you can argue with in review.

| Use                         | Never                       |
| --------------------------- | --------------------------- |
| `ps-*` `pe-*`               | `pl-*` `pr-*`               |
| `ms-*` `me-*`               | `ml-*` `mr-*`               |
| `start-*` `end-*`           | `left-*` `right-*`          |
| `text-start` `text-end`     | `text-left` `text-right`    |
| `rounded-s-*` `rounded-e-*` | `rounded-l-*` `rounded-r-*` |
| `border-s-*` `border-e-*`   | `border-l-*` `border-r-*`   |
| `space-x-* space-x-reverse` | bare `space-x-*`            |

Vertical utilities (`pt-` `pb-` `mt-` `mb-` `top-` `bottom-`) are direction-agnostic and always fine.

In raw CSS use the inline logical properties: `margin-inline-start`, `padding-inline-end`,
`inset-inline-start`, `border-inline-end`, `text-align: start`.

## The guard — three enforcement points

`scripts/preflight-rtl-check.mjs` is the single implementation, wired in three places:

| Where                             | When                                      | Effect             |
| --------------------------------- | ----------------------------------------- | ------------------ |
| `npm run preflight`               | manual, and first step of the build gate  | exit 1             |
| `.githooks/pre-commit`            | every commit (`core.hooksPath=.githooks`) | blocks the commit  |
| `.claude/hooks/preflight-rtl.mjs` | PostToolUse, after every Write/Edit       | immediate feedback |

Its exact `BANNED` table — each entry names the logical replacement in the failure message:

```js
[/\b[mp][lr]-/g,               "use ms-/me-/ps-/pe- instead of ml-/mr-/pl-/pr-"],
[/\b(?:left|right)-/g,         "use start-/end- instead of left-/right-"],
[/\btext-(?:left|right)\b/g,   "use text-start/text-end instead of text-left/text-right"],
[/\brounded-[lr](?:-|\b)/g,    "use rounded-s-/rounded-e- instead of rounded-l-/rounded-r-"],
[/\bborder-[lr](?:-|\b)/g,     "use border-s-/border-e- instead of border-l-/border-r-"],
```

### What it scans — and its blind spot

```js
const SCAN_DIRS = ["app", "components", "content"];
const SCAN_EXT = new Set([".tsx", ".jsx", ".ts", ".css", ".mdx"]);
```

**`lib/` and `data/` are NOT scanned.** A className string assembled in `lib/utils.ts` or a Tailwind
class embedded in a `data/*.ts` content string will sail straight through. Review those by eye.

### Known false-positive shapes

`\b[mp][lr]-` is deliberately broad. It matches any token starting `ml-` `mr-` `pl-` `pr-`, which can
catch a non-Tailwind identifier (a CSS custom property, a variable name, a URL fragment). If the guard
flags something that is genuinely direction-agnostic, rename the identifier rather than weakening the
regex — the regex protects far more than it costs.

## Let the browser mirror for you

Under `dir="rtl"` the browser already flips flex and grid inline axes, `justify-content`, and logical
insets. So:

- **Do not** add `flex-row-reverse` to "fix" an order that `dir="rtl"` already handles. The only
  legitimate use is wrapping a genuinely LTR island.
- **Do not** flip icon geometry by hand. A chevron that should point "forward" points _left_ in RTL —
  use a `rotate-180` under `[dir=rtl]` only when the glyph is directional (arrows), never for
  symmetric icons.
- **Do** trust `start`/`end`: `focus:start-4` in `app/layout.tsx:93` puts the skip link at the
  top-_right_ in Hebrew, which is correct.

## LTR islands

Latin and numeric runs inside Hebrew need isolation or the bidi algorithm reorders punctuation:

```tsx
<a href={TEL_HREF} dir="ltr">055-6601006</a>
<span dir="ltr">info@visionsecurity.co.il</span>
```

Apply `dir="ltr"` to phone numbers, email addresses, URLs, brand names in Latin script
(`Hikvision`, `Dahua`, `Provision-ISR`, `Risco`, `Ajax`, `Pima`, `Commax` — all in `BRANDS`), and
model numbers. Write the plain string in `data/*.ts`; add the markup in the component.

## Hebrew mechanics

- **Israeli formats:** phone `055-6601006`, currency `₪` after the number, dates `dd/mm/yyyy`.
- **Abbreviations take גרש `׳` and גרשיים `״`** — `רח׳`, `ח״פ`, `א׳–ה׳` — never straight ASCII
  `'` or `"`. `lib/site.ts:52-55` already does this correctly in `SITE.hours`.
- **Ranges use an en dash:** `08:00–18:00`, `3–5 ימים`.
- **The ב prefix attaches to the city name**, with no space: `בתל אביב`, `ברמת גן`, `בהרצליה`,
  `ברעננה`, `בכפר סבא`, `בפתח תקווה`, `בראשון לציון`, `בחולון`, `בנתניה`, `בגבעתיים`.
  `app/service-areas/[city]/page.tsx:34` (and the H1 at `:61`) interpolates `ב${city.name}` directly,
  which is correct for all ten current cities. A city whose name begins with a definite article
  (הרצליה is _not_ one — it is a proper noun) would need special handling; check before adding one.
- **Regions take their ב-form from `lib/site.ts`, never from a hand-typed ב.** `IN_AREA` maps each
  core region to its typed ב-form — ב + השרון drops the article, «בשרון», never «בהשרון» — and
  `IN_CORE_AREAS` is the whole phrase, «במרכז הארץ, בגוש דן ובשרון». Never put a ב in front of
  `CORE_AREAS_LINE` or `SITE.coverageLine` (it prefixes the first area only), nor in front of
  `NATIONWIDE_LINE` («שירות ארצי בתיאום» is a way of working, not a place). Do not strip a leading ה
  generically either — it breaks a name whose ה is a root letter («בהוד השרון»). `IN_AREA` is a
  total `Record`, so a new core region does not compile until its ב-form is written.
- **No language mixing mid-sentence.** An English brand or product name gets its own clause.
- **Never use emoji in body copy.** A `✓` inside a UI element is fine.

## Fonts

`lib/fonts.ts` publishes `--font-heading` (Rubik) and `--font-body` (Heebo) onto `<html>`, and
`app/globals.css` maps them through `@theme inline`. Use the `font-heading` / `font-body` utilities;
never name a font family in a component.

## Checklist

- [ ] `npm run preflight` passes.
- [ ] No `flex-row-reverse` added to compensate for `dir="rtl"`.
- [ ] Phone, email, URL and Latin brand names carry `dir="ltr"`.
- [ ] Hebrew abbreviations use `׳` / `״`; ranges use `–`.
- [ ] Any Tailwind class written into `lib/` or `data/` was reviewed by eye — the guard misses it.
- [ ] Copy is Hebrew end to end, with no mid-sentence language switch.
