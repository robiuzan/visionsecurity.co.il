---
name: seo-metadata
description: Titles, descriptions and canonicals through lib/seo.ts buildMetadata — the layout title template (a page never appends the brand; / writes its own because the template never reaches the root page; CI fails a doubled suffix), the `path` argument whose omission silently canonicalises a page to the homepage, the hand-maintained sitemap staticPaths and CI's sitemap-parity check, per-route title, H1 and description formulas, the brand share card in og:image, and heading structure. Use when adding a route or auditing metadata. Triggers: "meta title", "description", "canonical", "the title is doubled", "add a page to the sitemap", "כותרת עמוד", "heading structure", "why does this page canonicalise to the homepage".
---

# SEO metadata

All page metadata goes through **`buildMetadata()`** in `lib/seo.ts`. Do not hand-roll a `Metadata`
object and do not import `@ishub/site-kit/seo` in a page.

```ts
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "התקנת מצלמות אבטחה",
  description: "…",
  path: "/services/cctv", // ← REQUIRED in practice. See below.
});
```

## Trap 1 — the brand is already appended

`app/layout.tsx` sets:

```ts
title: {
  default: `${SITE.name} | התקנת מצלמות אבטחה, אזעקה וליווי פרויקטים בבנייה`,
  template: `%s | ${SITE.name}`,
}
```

Every page title is suffixed with `| וויז'ן סקיוריטי` automatically. **A page must never append the
brand itself.** The `default` shows only where a page sets no title — today the noindex 404.

**The one exception is `/`.** Next applies a layout's `title.template` to child segments only, never to
the root page, so `app/page.tsx` writes `` `התקנת מצלמות אבטחה ומערכות אזעקה במרכז | ${SITE.name}` ``
itself (since 2026-11-13; `docs/keyword-map.md` §3).

`app/about/page.tsx` once set `title: "אודות וויז'ן סקיוריטי"`, which rendered as
`אודות וויז'ן סקיוריטי | וויז'ן סקיוריטי`. Fixed 2026-08-17 — it sets `title: "אודות"` — and CI now
fails the build on any doubled suffix:

```bash
grep -rl "וויז'ן סקיוריטי | וויז'ן סקיוריטי" out --include=index.html
```

That command must return nothing.

## Trap 2 — `path` defaults to empty, so the canonical lies

`buildMetadata` builds the canonical as `` `${SITE.url}${path}` `` with `path = ""` by default. A page
that omits `path` therefore emits the homepage as its canonical (`https://visionsecurity.co.il/`) —
**telling Google the page is the homepage.** It compiles and it renders. What catches it now is the
link-graph gate in `postbuild`: every internal link must point at a page whose canonical is its own
URL, so any linked page with a borrowed canonical fails the build.

Always pass `path`, and write it **without** a trailing slash — `buildMetadata` and `app/sitemap.ts`
must agree: the sitemap's `url()` helper appends the slash, and Next's `trailingSlash: true` adds it to
the emitted canonical, so both read `https://visionsecurity.co.il/services/cctv/`. Audit call sites
with:

```bash
grep -rn -A4 'buildMetadata({' app --include=page.tsx | grep -B3 -L 'path:'
```

The not-found fallbacks of the dynamic routes (`buildMetadata({ title: "…לא נמצא", noindex: true })`)
omit `path`; they never emit a page in the static export.

## Trap 3 — the sitemap is half hand-written

`app/sitemap.ts` derives the service, city, solution and guide URLs from `data/*` — those are safe; it
also leaves out the flagship's `/services/construction-guidance/`, which canonicalises to
`/construction/`. But `staticPaths` is a **hand-maintained array of fourteen strings**. A new top-level
route builds, exports, renders and links correctly while being absent from `sitemap.xml` — until CI's
sitemap-parity step, which fails on any emitted indexable route the sitemap misses (and on any URL it
lists that is not one).

**Adding a static route means editing `staticPaths` in the same commit.** A `noindex` page stays out
of it: CI derives the exclusions from the export's robots meta (`/404/`, `/contact/thank-you/` and
`/legal/terms/` today). Verify:

```bash
find out -name index.html | wc -l     # 49 = 47 content + the noindex /contact/thank-you/ + 404
grep -c '<url>' out/sitemap.xml       # 45 = 47 − the flagship twin − the noindex /legal/terms/
```

Only the ten guides carry `<lastmod>` — their real `dateModified`. Never stamp the build time on a page
that did not change.

## Formulas

Titles are capped at roughly 60 characters _including_ the ` | וויז'ן סקיוריטי` suffix (~18), so the
page's own title has about **40 characters** to work with. Hebrew is compact; use it. The formulas are
owned by `docs/keyword-map.md` §3–§4; what ships today:

| Route type    | Title                                                                       | H1                                                                  |
| ------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Home          | `התקנת מצלמות אבטחה ומערכות אזעקה במרכז` (+ the brand, written by the page) | `התקנת מצלמות אבטחה ומערכות אזעקה — אבטחה שמתוכננת נכון, מהיסודות.` |
| Service       | `{service.title}`                                                           | `{service.title}`                                                   |
| City          | `מצלמות אבטחה ומערכות אזעקה ב{city}`                                        | same                                                                |
| Service index | `השירותים שלנו`                                                             | `השירותים שלנו`                                                     |
| City index    | `אזורי שירות`                                                               | `אזורי השירות שלנו`                                                 |
| Flagship      | `ליווי פרויקטים ואבטחה בבנייה`                                              | same                                                                |
| Guide         | the question (`guide.title`)                                                | the question, verbatim                                              |

The homepage H1's «אבטחה שמתוכננת נכון» is quoted word for word by the owner-approved evergreen live
line (`content/live/_campaigns.mjs`) — keep it.

Descriptions: 140–160 characters, lead with the concrete offer, name the coverage or city, close with
the phone number. Every description must be unique — two routes sharing one is a duplicate-content
signal. The city template's description in `generateMetadata` (`app/service-areas/[city]/page.tsx`) is
the pattern to follow for shape — but measure the length: with today's names it renders at 136–142
characters, under the floor for eight of the ten cities (2026-11-14). The `ב${city.name}` prefix is
correct for all ten current cities (see `/hebrew-rtl` and `/local-seo-il` for the grammar). Build the
facts from `lib/site.ts` (`SITE.name`, `SITE.phone`, `trustFactText()`, `IN_CORE_AREAS`) rather than
typing them.

## Headings

Exactly one `<h1>` per route (CI asserts it), matching search intent and close to the title without
being identical. Everything else `<h2>`/`<h3>` with no skipped levels.
`components/sections/PageHeader.tsx` renders the `<h1>` on most inner pages — check you are not adding
a second.

## Open Graph

`buildMetadata` sets `openGraph` with `he_IL`, the canonical URL, the site name and the brand share card
(`ogImageMeta(manifest.images)`); `app/layout.tsx` sets the same image as the default. Per-page OG
images are not wired and are not needed today — and a page rendering may never become one (CLAUDE.md
§15 D15). CI fails a page without `og:image`.

## Checklist

- [ ] Title does **not** append the brand (only `/` writes its own).
- [ ] `path` is passed, with no trailing slash.
- [ ] Description is unique and 140–160 chars.
- [ ] New static route added to `staticPaths` in `app/sitemap.ts` (unless it is `noindex`).
- [ ] Exactly one `<h1>`; heading order unbroken.
- [ ] `npm run build`, then re-run the two grep checks above.

Full gate: `/qa-build-gate`. Keyword strategy: `docs/keyword-map.md` and `/local-seo-il`.
