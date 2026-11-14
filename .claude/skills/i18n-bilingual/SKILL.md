---
name: i18n-bilingual
description: Bilingual architecture for this Hebrew RTL static export — why output "export" forbids middleware-based locale routing, the path-prefixed /en/ design with Hebrew staying at the root, reciprocal hreflang and x-default, per-locale self-referencing canonicals, deriving lang/dir from the route instead of SITE.dir, the string-extraction refactor that must land first, and the decision gate that says do not ship English yet. Use when adding a second language, auditing locale handling, or when asked why there is no English site. Triggers "i18n", "multilingual", "English version", "hreflang", "add a locale", "translate the site", "אנגלית", "x-default", "locale routing", "why is llms.txt in English".
---

# Bilingual architecture

Full rationale and the decision gate live in
[docs/accessibility-and-i18n.md](../../docs/accessibility-and-i18n.md) Part B. This skill is the
implementation rule set.

## Where things stand

**Single locale, Hebrew, and that is currently correct.** `<html lang="he" dir="rtl">` comes from
`SITE.languageCode` / `SITE.dir` in `app/layout.tsx`. No locale segment, no `hreflang`, no i18n
library. Hebrew string literals live inline in JSX and in `data/*.ts`.

**`public/llms.txt` is English on purpose.** It is a machine-facing entity summary aimed at
English-primary language models — not the beginning of an English site. Do not translate it to
Hebrew "for consistency", and do not cite it as evidence that bilingual support exists.

## The constraint that decides the architecture

`next.config.mjs` sets `output: "export"`. **No middleware.** Therefore:

| Approach                                        | Works here                                            |
| ----------------------------------------------- | ----------------------------------------------------- |
| `Accept-Language` negotiation                   | ❌ no server                                          |
| IP-based locale routing                         | ❌ no server                                          |
| Cookie-based locale redirect (server)           | ❌ no server                                          |
| `next-intl` / `next-i18next` middleware routing | ❌ middleware is forbidden                            |
| **Path-prefixed locales, statically generated** | ✅ **the only option — and the best for SEO**         |
| Edge redirect via `public/_redirects`           | ✅ but never for crawlers or the canonical Hebrew URL |

## The design

**Hebrew stays at the root. Never move it to `/he/`.** It holds all existing equity; relocating it
breaks every indexed URL and every citation.

```
/                       he-IL  rtl   ← unchanged, canonical, x-default
/services/cctv/         he-IL  rtl
/en/                    en     ltr
/en/services/cctv/      en     ltr
```

## The contract — all seven, or it is broken

1. **`lang` and `dir` derive from the route's locale**, not from the `SITE.dir` constant. `lib/site.ts`
   exposes a locale map; `app/layout.tsx` reads the active locale. **This refactor lands first;
   nothing else can proceed without it.**
2. **Reciprocal `hreflang` on every page, in every locale, plus `x-default` → the Hebrew URL.**
   Non-reciprocal `hreflang` is ignored by Google. Both directions or neither.
   ```html
   <link rel="alternate" hreflang="he-IL" href="https://visionsecurity.co.il/services/cctv/" />
   <link rel="alternate" hreflang="en" href="https://visionsecurity.co.il/en/services/cctv/" />
   <link rel="alternate" hreflang="x-default" href="https://visionsecurity.co.il/services/cctv/" />
   ```
3. **Self-referencing canonical per locale.** An English page canonicalising to its Hebrew counterpart
   deindexes the English page — the classic way this gets broken. `buildMetadata()`'s `path` argument
   must carry the locale prefix; omitting `path` silently canonicalises a page to the homepage.
4. **`app/sitemap.ts` emits every locale variant.** Its `staticPaths` array is **hand-maintained** — a
   new locale is a manual addition and a silent omission is likely. Extend the build gate's
   sitemap-vs-export parity assertion to cover locale counts.
5. **JSON-LD:** one `LocalBusiness` node with a **shared `@id`** across locales — the business is one
   entity regardless of page language. Only `WebPage`/`Article` nodes vary, via `inLanguage`.
6. **Slugs stay English in both locales.** They already are. Never transliterate.
7. **No partial launch.** If a route exists in Hebrew it exists in English, or English does not
   launch. Missing routes turn `hreflang` into a 404 generator and waste crawl budget.

## The string-extraction refactor

The prerequisite, and the bulk of the work. Hebrew literals must leave JSX first.

```ts
// data/i18n/he.ts, data/i18n/en.ts — same keys, type-checked against one shared shape
export const he = { nav: { services: "שירותים" /* … */ } } as const;
```

`data/services.ts`, `cities.ts`, `solutions.ts`, `guides.ts`, `faqs.ts`, `process.ts` become
locale-keyed. Large, mechanical, low risk.

> **Ship the refactor with only Hebrew present first**, and prove the Hebrew site is byte-identical
> before adding a second locale. Two large changes at once makes a regression impossible to bisect.

## Direction handling

- `dir` on `<html>` from the locale — nowhere else. Never a competing `dir` on a wrapper.
- **Logical Tailwind utilities keep working unchanged in both directions.** `ps-*`/`pe-*`,
  `ms-*`/`me-*`, `start-*`/`end-*`, `text-start`/`text-end` flip automatically.

  > This is why the RTL guard's ban on physical utilities matters beyond RTL correctness: **it is what
  > makes bilingual possible at all.** A codebase full of `pl-4` would need a rewrite. This one needs
  > none. Do not weaken the guard.

- **LTR/RTL islands work both ways.** In Hebrew pages: phone, email, URLs, model numbers get
  `dir="ltr"`. In English pages: embedded Hebrew (the brand name) gets `dir="rtl"`.
- **Never mirror:** logos, photographs, technical diagrams, media playback controls, or anything
  depicting physical reality (a camera's field of view).
- ⚠️ The guard scans `app/`, `components/`, `content/` only. **`lib/` and `data/` are blind spots** —
  and a locale map in `lib/` is exactly the kind of file that would carry a stray physical utility.
  Review those by eye.

## Metadata per locale

- OG `locale`: `he_IL` / `en_US`. Add `alternateLocale` for the other.
- `<title>` template: the layout sets `%s | ${SITE.name}` — an English page must not append an English
  brand a second time. `/about/` shipped exactly that doubled brand until 2026-08-17 (CI now fails a
  doubled Hebrew suffix); do not replicate it per locale.
- Descriptions are **written per locale**, never machine-translated. A translated meta description
  reads as untrustworthy in a trust-driven category.

## Do not ship English until

- [ ] A real, identified English-speaking segment exists — not a hypothesis.
- [ ] Someone will **maintain** the English copy. A stale English site is a trust defect and a
      duplicate-content liability.
- [ ] Translation is human, by someone who knows the trade vocabulary.
- [ ] `/about/` clears its Hebrew word floor (it is currently the one page below its bar).
- [ ] The string-extraction refactor has shipped alone, with Hebrew unaffected.

**Half a bilingual site is worse than a whole monolingual one.** If asked to "just add an English
homepage", say no and explain this.
