---
name: new-article
description: Add a long-form Hebrew guide to the EXISTING /guides/ silo — a Guide entry in data/guides.ts (question-form title, 60-word answer block, sections with paragraphs/bullets/tables), automatic sitemap + Article JSON-LD via articleJsonLd (author = the business entity), the 900-word depth bar, and in-copy links into services and cities. Use when adding editorial content for topical authority and AEO. Triggers: "write an article", "add a guide", "מדריך", "blog post", "knowledge hub", "topical authority", "content for SEO".
---

> **Status update (2026-08-24):** the editorial surface this skill originally scoped now EXISTS —
> `/guides/` hub + `/guides/[slug]/` route, the typed `Guide` model in `data/guides.ts`,
> `articleJsonLd` in `lib/structured-data.ts` (author = the business entity per business-facts §B),
> and guide URLs derived in `app/sitemap.ts` with real `dateModified`. **Adding a guide is now a
> data-only change:** add a `Guide` entry to `data/guides.ts` and the route, sitemap and JSON-LD
> pick it up. The build-the-route instructions below are kept as a record of how it was built —
> do not scaffold a second route.

# Publish a guide

**The route does not exist.** There are 14 `page.tsx` files under `app/` and none of them is a blog,
guide, or article surface; `content/` holds a single `.gitkeep`. That is the whole topical-authority gap
in one line — every page on this site sells something, and nothing on it _teaches_ anything.

So this skill is two jobs. **Part 1 is one-time**: build the surface. **Part 2 runs every article.**
Don't skip Part 1 and don't half-build it — a guide that isn't in `sitemap.xml` and isn't linked from
the footer is a file, not a page.

---

# Part 1 — build the surface (once)

## Namespace: `/guides/`, English slugs

`/services/{slug}/` and `/service-areas/{city}/` both use English kebab-case slugs
(`construction-guidance`, `kfar-saba`). Match them: `/guides/` and `/guides/{slug}/`. This site has
**no Hebrew URL segments**, so none of the percent-encoding/`normalize("NFC")` machinery other fleet
sites need applies here. Keep it that way.

`next.config.mjs:10` sets `trailingSlash: true` — every emitted URL ends in `/`.

## 1. Types → `lib/types.ts`

All domain types live in one file (`lib/types.ts:1-61`: `Service`, `City`, `Faq`, `Testimonial`,
`ProcessStep`, `LeadPayload`). Append there rather than starting a new types module.

```ts
export type ArticleBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "heading"; text: string } // rendered as <h2>
  | { kind: "list"; ordered?: boolean; items: string[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "answer"; text: string } // the 40–60 word opening answer
  | { kind: "callout"; tone: "note" | "warn"; text: string };

export interface Article {
  slug: string; // English kebab-case
  title: string; // the question, in Hebrew
  description: string; // ≤160 chars, feeds buildMetadata
  datePublished: string; // ISO, e.g. "2026-08-16"
  dateModified: string;
  blocks: ArticleBlock[];
  faqs: ServiceFaq[]; // reuse the existing shape → FAQPage
  relatedServices: string[]; // service slugs from data/services.ts
  relatedCities?: string[]; // city slugs from data/cities.ts
}
```

Typed blocks, not MDX: no new dependency, no second build step, and `strict` +
`noUncheckedIndexedAccess` keep their teeth. The decisive reason is that **`FAQPage` is derived from
`faqs`**, so the schema cannot drift from the copy.

## 2. Data → `content/articles/<slug>.ts` (+ a `data/articles.ts` index)

`content/` currently holds only `.gitkeep`, and it is already inside the RTL guard's scan set
(`scripts/preflight-rtl-check.mjs:13` — `SCAN_DIRS = ["app","components","content"]`), so article files
get the logical-utility check for free. Re-export them from `data/articles.ts` with the same shape the
other data modules use — a typed array plus a lookup (`data/services.ts` ends with
`getServiceBySlug`; `data/cities.ts` with `getCityBySlug`):

```ts
export const articles: Article[] = [ … ];
export function getArticleBySlug(slug: string): Article | undefined { … }
```

## 3. Route → `app/guides/[slug]/page.tsx`

Model it line-for-line on `app/services/[slug]/page.tsx`:

- `generateStaticParams()` returning `{ slug }` (`app/services/[slug]/page.tsx:24-26`).
- `generateMetadata()` via `buildMetadata` from `lib/seo.ts:16-37`, with `path: "/guides/<slug>"` and
  a `noindex: true` fallback when the slug misses (`app/services/[slug]/page.tsx:28-38`).
- `notFound()` on a miss (`:40-44`).
- **No `dynamicParams`** — it is set nowhere in this repo, and `output: "export"` already refuses
  unknown params. Match the house.

Also add the index at `app/guides/page.tsx`.

## 4. Sitemap — the step that gets forgotten

`app/sitemap.ts:18-31` is a **hand-maintained** `staticPaths` array. Nothing derives it from the
filesystem. A new route builds cleanly and is silently absent from `sitemap.xml`.

Two edits:

- Add `"/guides"` to `staticPaths`.
- Add a `guideRoutes` map next to `serviceRoutes` (`:38-42`) and `cityRoutes` (`:43-46`), then spread it
  into the return at `:48`.

Build every URL through the `url()` helper at `app/sitemap.ts:11-13` — it appends the trailing slash
that `trailingSlash: true` requires. A hand-built string costs a 307 hop on every crawl.

`app/robots.ts` allows everything and points at `/sitemap.xml`; no change needed.

## 5. Internal links — or it's an orphan

- `lib/site.ts:64-71` — `NAV_LINKS` drives both the desktop and mobile navbar.
- `components/layout/Footer.tsx:8-16` — `quickLinks`.

Add `/guides` to at least the footer. Then link **into** individual guides from the related service
pages, so each guide has an inbound path that isn't the index.

## 6. Schema — you must write `articleJsonLd` yourself

The shared kit exports exactly five things (`node_modules/@ishub/site-kit/src/seo/index.ts`):
`localBusinessJsonLd:78`, `serviceJsonLd:118`, `faqJsonLd:137`, `breadcrumbJsonLd:152`,
`jsonLdScript:169`. **There is no Article or BlogPosting builder.** Add one to
`lib/structured-data.ts` alongside the four existing wrappers (`lib/structured-data.ts:15-42`):

```ts
export function articleJsonLd(article: Article): Record<string, unknown> {
  const url = `${SITE.url}/guides/${article.slug}/`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    inLanguage: SITE.locale,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    publisher: { "@id": `${SITE.url}/#business` },
  };
}
```

`${SITE.url}/#business` is not a guess — it is the exact `@id` the kit mints for the LocalBusiness node
at `seo/index.ts:98`. Getting it right is what joins the article to the business in one graph.

**`author` is deliberately absent.** No named person exists anywhere in `app/`, `data/` or `lib/`; the
owner's name is still an open item (`brief.md:23`, `brief.md:302`). Emit the organization as publisher
and leave `author` off, or set it to the organization — **never invent a byline.** This repo already
carries five fabricated testimonials with a `TODO(client)` at `data/testimonials.ts:3-6`; do not add a
second layer of invented trust signals.

Emit all three nodes with `<JsonLd>` (`components/ui/JsonLd.tsx`), the way
`app/services/[slug]/page.tsx:168-170` does: `articleJsonLd` + `breadcrumbJsonLd` + `faqPageJsonLd`.

## 7. Render with what already exists

| Need                     | Use                                          | Why                                                              |
| ------------------------ | -------------------------------------------- | ---------------------------------------------------------------- |
| Title + breadcrumbs band | `components/sections/PageHeader.tsx:5-15`    | takes `title`, `subtitle`, `breadcrumbs`; renders the `h1`       |
| Long-form body           | `components/ui/Prose.tsx:10-16`              | already styles `h2`/`p`/`ul`/`a`/`strong`, uses `ps-6` (logical) |
| FAQ block                | `components/sections/FaqAccordion.tsx:10`    | native `<details>`, zero client JS                               |
| Closing CTA              | `components/sections/LeadCaptureSection.tsx` | the `#lead-form` target the whole site links to                  |

Breadcrumbs are `[{ name: "בית", path: "/" }, { name: "מדריכים", path: "/guides" }, { name: title, path: "/guides/<slug>" }]`
— the same array feeds `<PageHeader>` and `breadcrumbJsonLd` (see `app/faq/page.tsx:18-21` for the
pattern of building it once and passing it twice).

---

# Part 2 — the article itself

## Structure

1. `<h1>` = the question, verbatim. `PageHeader` renders it.
2. An **`answer` block in the first 60 words** — the complete answer before any preamble.
3. Body under **question-form `<h2>`s**, each answerable on its own.
4. **At least one table or list a reader would screenshot** — a camera-count-by-property-type table, a
   wired-vs-wireless comparison, a build-stage timeline. This is what makes the page citable rather
   than merely correct.
5. 3–5 FAQs → `FAQPage`.
6. `datePublished` / `dateModified`, shown on the page, not just in schema.
7. 2–3 in-copy links to `/services/{slug}/` and 1–2 to `/service-areas/{city}/`, with descriptive
   Hebrew anchors.
8. Closing CTA.

**900-word floor.** A short guide that restates a service page is worse than no guide — it competes
with the page you actually want ranking.

## Topic selection

Start from what the business genuinely does (`data/services.ts`, six entries: `construction-guidance`,
`cctv`, `alarm-systems`, `intercom`, `access-control`, `infrastructure`) and pick questions the
service pages **cannot** answer at length. The flagship is the strongest angle — nobody else writes it:

- מתי משלבים תשתית מתח נמוך בפרויקט בנייה — לפי שלד, גמר ומסירה
- כמה מצלמות צריך לבית פרטי ואיפה בדיוק ממקמים אותן
- אזעקה אלחוטית מול קווית — מה מתאים לבית קיים ומה לבנייה חדשה
- כמה ימי הקלטה צריך, ואיך זה מתורגם לאחסון בפועל
- אינטרקום ובקרת כניסה בבניין משותף — מה ועד בית צריך לדעת לפני שמזמינים

Each must answer better than the service page does, then link to it for the commercial action. Note
`construction-guidance`'s own FAQ already answers _"מתי הכי נכון לשלב אתכם בפרויקט?"_ in two sentences
(`data/services.ts`) — the guide is the long form of that, not a paraphrase of it.

## Copy rules

- Hebrew, RTL, `he-IL`. Phone `055-6601006`, dates `DD/MM/YYYY`, currency `₪`.
- Tone: friendly-professional, "אנחנו", the promise is **שקט נפשי**. No hype, no "זול", no
  fear-mongering.
- **Never quote a price.** There is no `₪` string anywhere in `data/`, `app/` or `components/` and no
  pricing page — the site deliberately publishes ranges nowhere. Talk about what drives cost, not what
  it costs.
- Never invent warranty terms, standards compliance, certifications, or project counts. Unverified →
  leave it out and record it as a `TODO(confirm)`.
- Latin-script runs (`Hikvision`, `NVR`, `IP`, `PoE`) get `dir="ltr"` — see `TrustBar.tsx:34`.
- Logical Tailwind utilities only; `content/` is scanned by the pre-flight guard, so a stray `pl-4` in
  an article file will block the commit.

## Steps

1. Pick a question; confirm no existing service or city page already targets it.
2. Part 1 if the route doesn't exist yet. Otherwise straight to 3.
3. `content/articles/<slug>.ts`, registered in `data/articles.ts`.
4. Write to the structure above.
5. Add the sitemap entry — **`staticPaths` will not add itself.**
6. Wire `Article` + `BreadcrumbList` + `FAQPage`.
7. Add inbound links from the related service pages.
8. Run the gate.

## Verify

```bash
npm run preflight && npm run lint && npm run typecheck && npm run format:check && npm run build
ls out/guides/<slug>/index.html
grep -c "<loc>" out/sitemap.xml     # baseline today is 28
```

The baseline is **28 sitemap URLs / 29 emitted `index.html` (28 content + 404)**. After one guide plus
the index the counts must be 30 and 31. If they aren't, step 5 was skipped.

## Checklist

- [ ] ≥900 unique words; answers the question better than any existing page.
- [ ] Answer block inside the first 60 words, complete in the first sentence.
- [ ] Question-form `<h2>`s; exactly one `<h1>` (from `PageHeader`).
- [ ] At least one table or comparison worth citing.
- [ ] Real `datePublished`/`dateModified`; **no invented author**.
- [ ] `Article` + `BreadcrumbList` + `FAQPage` emitted, FAQ derived from `article.faqs`.
- [ ] 3+ contextual internal links out, plus at least one inbound link added elsewhere.
- [ ] `/guides` in the footer (and `NAV_LINKS` if it's a primary surface).
- [ ] Present in `out/` **and** `out/sitemap.xml`; URL ends in `/`.
- [ ] No price, no invented certification, no fabricated person.

## Gotchas

- `app/sitemap.ts` is hand-maintained. This is the single most likely failure of the whole task.
- The kit has no `Article` builder — writing one in `lib/structured-data.ts` is expected, not a hack.
  Do **not** import `@ishub/site-kit/seo` directly from a page; everything goes through
  `lib/structured-data.ts`, which is where the fleet wrappers live.
- Static export forbids `headers()`, `redirects()`, `rewrites()`, middleware, API routes and ISR — a
  guide is a build-time artifact, so "publish on a schedule" means "rebuild and redeploy".
- `dateModified` that never moves is a negative signal. Bump it when you edit, and only when you edit.
- Two deep guides beat eight thin ones. If you can't clear 900 words of genuinely new information,
  the material belongs in the existing service page's FAQ instead.
