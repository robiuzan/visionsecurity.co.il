# Keyword map — וויז'ן סקיוריטי

Which query each route owns, and the title / H1 / description formulas that express it.
`hebrew-copywriter`, `seo-metadata`, `new-service` and `new-city` write against this file;
`seo-auditor` and `local-seo-strategist` audit against it.

---

## 1. The head terms

There are **two**, aimed at different buyers, and conflating them is the main strategic risk.

|             | Consumer                              | Professional                                         |
| ----------- | ------------------------------------- | ---------------------------------------------------- |
| Head term   | `התקנת מצלמות אבטחה`                  | `ליווי פרויקטים ואבטחה בבנייה`                       |
| Buyer       | homeowners, businesses, ועדי בתים     | יזמים, קבלנים, מנהלי עבודה                           |
| Motivation  | peace of mind, deterrence, monitoring | schedule, spec, avoiding rework                      |
| Competition | very high — a crowded national market | thin, and largely uncontested                        |
| Owns        | `/`, `/services/cctv/`, city pages    | `/construction/`, `/services/construction-guidance/` |

**The professional head term is where this site can actually win.** It is the one offering a
competitor cannot replicate by buying the same cameras, and almost nobody optimises for it. The
consumer term is worth pursuing locally (city × service), not nationally.

---

## 2. Keyword tiers

**Tier 1 — service head terms** (one route each, six total)

| Slug                    | Primary                      | Secondary                                                 |
| ----------------------- | ---------------------------- | --------------------------------------------------------- |
| `cctv`                  | התקנת מצלמות אבטחה           | מצלמות אבטחה לבית · מצלמות אבטחה לעסק · מצלמות IP         |
| `alarm-systems`         | מערכות אזעקה                 | התקנת אזעקה לבית · אזעקה לעסק · גלאי תנועה                |
| `intercom`              | אינטרקום                     | אינטרקום וידאו · אינטרקום לבניין · החלפת אינטרקום         |
| `access-control`        | בקרת כניסה                   | בקרת כניסה לבניין · קורא כרטיסים · מנעול חשמלי            |
| `infrastructure`        | תשתיות מתח נמוך              | חיווט מתח נמוך · תשתית תקשורת · נקודות רשת                |
| `construction-guidance` | ליווי פרויקטים ואבטחה בבנייה | אבטחה באתר בנייה · תכנון תשתית בבנייה · מנהל פרויקט אבטחה |

**Tier 2 — service × city** (the local layer; see §6 for the expansion rule)

**Tier 3 — informational** (live on `/guides/` since 2026-08-24; ten guides since 2026-11-13)

- כמה עולה מערכת מצלמות אבטחה לבית
- מצלמות אבטחה חוטי או אלחוטי — מה עדיף
- מתי לשלב תשתית אבטחה בבנייה חדשה
- איך בוחרים מערכת אזעקה לבית פרטי
- בקרת כניסה לבניין מגורים — מה ועד הבית צריך לדעת
- כמה מצלמות אבטחה צריך לבית ואיפה למקם אותן
- החלפת אינטרקום ישן
- מה זה תשתית מתח נמוך
- מה לבדוק לפני שבוחרים מתקין מצלמות אבטחה
- איך עובדת מערכת מצלמות — הקלטה, אינטרנט, חשמל וסייבר (the questions the 2026-11-13 competitor
  read found answered elsewhere and nowhere here: recording when the internet drops, power cuts,
  NVR/DVR/PoE, camera cyber-security)

These are exactly the questions `data/faqs.ts` already answers in two sentences. A guide per question
is the cheapest topical-authority and AEO win available — and the only page type that can plausibly
earn links.

---

## 3. Title formulas

**The layout already appends `| וויז'ן סקיוריטי`.** A page title must never include the brand.
The one exception is `/`: Next applies a layout's `title.template` to child segments only, never to
the root page, so the homepage writes `… | ${SITE.name}` itself (since 2026-11-13; before that its
title carried no brand at all).
Budget: ~60 chars total, minus ~18 for the suffix, leaves **~40 characters**.

| Route                    | Formula                              | Example                         |
| ------------------------ | ------------------------------------ | ------------------------------- |
| `/`                      | layout default                       | —                               |
| `/services/{slug}/`      | `{service.title}`                    | `התקנת מצלמות אבטחה`            |
| `/service-areas/{city}/` | `מצלמות אבטחה ומערכות אזעקה ב{city}` | `…בתל אביב`                     |
| `/services/`             | `שירותים`                            |                                 |
| `/service-areas/`        | `אזורי שירות`                        |                                 |
| `/construction/`         | `ליווי פרויקטים ואבטחה בבנייה`       |                                 |
| `/about/`                | `אודות`                              | **not** `אודות וויז'ן סקיוריטי` |
| `/faq/`                  | `שאלות נפוצות`                       |                                 |
| `/guides/{slug}/`        | the question, trimmed                | `כמה עולה מערכת מצלמות לבית`    |

---

## 4. H1 formulas

The H1 may be warmer than the title, but must carry the same intent.

| Route                    | H1                                                                                                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                      | `התקנת מצלמות אבטחה ומערכות אזעקה — אבטחה שמתוכננת נכון, מהיסודות.` (since 2026-11-13; title `התקנת מצלמות אבטחה ומערכות אזעקה במרכז`; the second half is quoted by the live evergreen line) |
| `/services/{slug}/`      | `{service.title}`                                                                                                                                                                            |
| `/service-areas/{city}/` | `מצלמות אבטחה ומערכות אזעקה ב{city}`                                                                                                                                                         |
| `/construction/`         | `ליווי פרויקטים ואבטחה בבנייה`                                                                                                                                                               |
| `/guides/{slug}/`        | the question verbatim                                                                                                                                                                        |

Exactly one H1 per route.

---

## 5. Description formulas

140–160 characters, unique per route. Lead with the concrete offer, name the coverage or city, close
with the phone number.

```
{what we install} ב{city} — {differentiator}. {proof or coverage}. חייגו 055-6601006.
```

Never reuse a description across routes; duplicates are a quality signal.

---

## 6. The service × city matrix — and its cap

Six services × ten cities = 60 theoretical intersections against 16 published pages.

**Do not build the matrix.** Sixty templated pages is a doorway farm, and the ten city pages that
exist already fail the doorway test — all ten are byte-identical apart from the interpolated name
(`content-standards.md` §2).

The expansion rule, in order:

1. **Fix the link graph first — done 2026-08-17.** The cluster is linked from nav, footer, homepage
   and every service page. A page nothing links to cannot rank regardless of its copy.
2. **Deepen the ten that exist** until each passes the doorway test.
3. **Only then** consider a service × city page, and only where all three hold: real local demand,
   something genuinely city-specific to say, and a service worth the page.

The strongest candidates, if it ever gets that far — dense, high-value, and where the flagship's
buyers actually are:

| Intersection                               | Why                                    |
| ------------------------------------------ | -------------------------------------- |
| `cctv` × תל אביב                           | highest volume, but hardest            |
| `construction-guidance` × תל אביב / רמת גן | where the towers are going up          |
| `access-control` × ראשון לציון / חולון     | large residential blocks, ועדי בתים    |
| `intercom` × גבעתיים / רמת גן              | older stock replacing legacy intercoms |

Note the flagship's geography is **where construction is happening**, not where homeowners live.
Do not treat it like the consumer services.

---

## 7. Route → primary keyword

| Route                              | Primary                                                                 |
| ---------------------------------- | ----------------------------------------------------------------------- |
| `/`                                | התקנת מצלמות אבטחה                                                      |
| `/services/`                       | שירותי אבטחה ומתח נמוך                                                  |
| `/services/cctv/`                  | התקנת מצלמות אבטחה                                                      |
| `/services/alarm-systems/`         | מערכות אזעקה                                                            |
| `/services/intercom/`              | אינטרקום                                                                |
| `/services/access-control/`        | בקרת כניסה                                                              |
| `/services/infrastructure/`        | תשתיות מתח נמוך                                                         |
| `/construction/`                   | ליווי פרויקטים ואבטחה בבנייה                                            |
| `/services/construction-guidance/` | canonicalises to `/construction/`                                       |
| `/service-areas/`                  | אזורי שירות                                                             |
| `/service-areas/{city}/`           | מצלמות אבטחה ב{city}                                                    |
| `/about/`                          | brand                                                                   |
| `/gallery/`                        | גלריה — התקנת מערכות אבטחה (illustrations; no portfolio claim)          |
| `/reviews/`                        | brand                                                                   |
| `/faq/`                            | long-tail informational                                                 |
| `/contact/`                        | brand + navigational                                                    |
| `/pricing/`                        | כמה עולה מערכת אבטחה / מצלמות                                           |
| `/solutions/{slug}/`               | מצלמות אבטחה לפי סוג נכס — לבית פרטי, לעסק, לבניין מגורים, למשרד, למחסן |
| `/guides/{slug}/`                  | the guide question, verbatim                                            |

### The `/construction/` conflict — resolved 2026-08-17

`/construction/` is the **canonical owner** of the flagship term. It is the nav-linked B2B landing
page; the service page canonicalises to it (`app/services/[slug]/page.tsx` sets
`path: "/construction"` when `service.flagship`), is excluded from the sitemap, and emits breadcrumbs
only — `/construction/` owns the `Service` + `FAQPage` nodes, with its Service node's `url` pointing
at itself.

Consequences for writers: **deep B2B copy goes on `/construction/`** — case studies, the spec
process, coordination with the קבלן. The service page stays as the browsable entry inside the
services silo; do not invest copy there, and do not undo the canonical without a deliberate decision.
