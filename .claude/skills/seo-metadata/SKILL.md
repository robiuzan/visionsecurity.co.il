---
name: seo-metadata
description: Titles, descriptions and canonicals through lib/seo.ts buildMetadata — the layout title template and the doubled-brand suffix it creates on /about/, the `path` argument whose omission silently canonicalises a page to the homepage, the hand-maintained sitemap staticPaths, per-route title and description formulas for the six services and ten cities, and heading structure. Use when adding a route or auditing metadata. Triggers: "meta title", "description", "canonical", "the title is doubled", "add a page to the sitemap", "כותרת עמוד", "heading structure", "why does this page canonicalise to the homepage".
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
brand itself.**

`app/about/page.tsx:13` currently sets `title: "אודות וויז'ן סקיוריטי"`, which renders as
`אודות וויז'ן סקיוריטי | וויז'ן סקיוריטי`. Verified in the export — it is the only page doing this:

```bash
grep -rl "וויז'ן סקיוריטי | וויז'ן סקיוריטי" out --include=index.html
```

That command must return nothing. The fix is `title: "אודות"`.

## Trap 2 — `path` defaults to empty, so the canonical lies

`buildMetadata` builds the canonical as `` `${SITE.url}${path}` `` with `path = ""` by default. A page
that omits `path` therefore emits `<link rel="canonical" href="https://visionsecurity.co.il">` —
**telling Google the page is the homepage.** It compiles, it ships, and nothing surfaces it until an
SEO audit.

Always pass `path`, and write it **without** a trailing slash — `buildMetadata` and `app/sitemap.ts`
must agree, and the sitemap's `url()` helper appends the slash. Audit call sites with:

```bash
grep -rn -A4 'buildMetadata({' app --include=page.tsx | grep -B3 -L 'path:'
```

## Trap 3 — the sitemap is half hand-written

`app/sitemap.ts` derives the six service and ten city URLs from `data/*` — those are safe. But
`staticPaths` is a **hand-maintained array of twelve strings**. A new top-level route builds, exports,
renders and links correctly while being silently absent from `sitemap.xml`.

**Adding a static route means editing `staticPaths` in the same commit.** Verify:

```bash
find out -name index.html | wc -l     # 29 = 28 content + 404
grep -c '<url>' out/sitemap.xml       # 28
```

## Formulas

Titles are capped at roughly 60 characters _including_ the ` | וויז'ן סקיוריטי` suffix (~18), so the
page's own title has about **40 characters** to work with. Hebrew is compact; use it.

| Route type    | Title                                | H1                               |
| ------------- | ------------------------------------ | -------------------------------- |
| Home          | (layout default)                     | `אבטחה שמתוכננת נכון — מהיסודות` |
| Service       | `{service.title}`                    | `{service.title}`                |
| City          | `מצלמות אבטחה ומערכות אזעקה ב{city}` | same                             |
| Service index | `שירותים`                            | `השירותים שלנו`                  |
| City index    | `אזורי שירות`                        | `אזורי שירות`                    |
| Flagship      | `ליווי פרויקטים ואבטחה בבנייה`       | same                             |

Descriptions: 140–160 characters, lead with the concrete offer, name the coverage or city, close with
the phone number. Every description must be unique — two routes sharing one is a duplicate-content
signal. The city template at `app/service-areas/[city]/page.tsx:29-30` is the pattern to follow, and
the `ב${city.name}` prefix is correct for all ten current cities (see `/hebrew-rtl` for the grammar).

## Headings

Exactly one `<h1>` per route, matching search intent and close to the title without being identical.
Everything else `<h2>`/`<h3>` with no skipped levels. `components/sections/PageHeader.tsx` renders the
`<h1>` on most inner pages — check you are not adding a second.

## Open Graph

`buildMetadata` sets `openGraph` with `he_IL`, the canonical URL and the site name. The shared OG
image comes from the manifest via `ogImageMeta(manifest.images)` in `app/layout.tsx` and is inherited;
per-page OG images are not wired and are not needed today.

## Checklist

- [ ] Title does **not** append the brand.
- [ ] `path` is passed, with no trailing slash.
- [ ] Description is unique and 140–160 chars.
- [ ] New static route added to `staticPaths` in `app/sitemap.ts`.
- [ ] Exactly one `<h1>`; heading order unbroken.
- [ ] `npm run build`, then re-run the two grep checks above.

Full gate: `/qa-build-gate`. Keyword strategy: `docs/keyword-map.md` and `/local-seo-il`.
