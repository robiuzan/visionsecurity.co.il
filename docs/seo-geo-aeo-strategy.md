# SEO / GEO / AEO strategy — the search architecture

The **strategy layer**. It decides _what surfaces exist, why, and how they connect_. The execution
bars live elsewhere and this file does not restate them:

| For                                               | Read                                               |
| ------------------------------------------------- | -------------------------------------------------- |
| Term lists, title/H1/description formulas         | [keyword-map.md](keyword-map.md)                   |
| Word floors, the doorway test, answer-block shape | [content-standards.md](content-standards.md)       |
| The JSON-LD node graph                            | [schema-graph.md](schema-graph.md)                 |
| Ranked findings and their priorities              | [optimization-backlog.md](optimization-backlog.md) |
| Which claims are unverified                       | [business-facts.md](business-facts.md)             |
| Sequencing already agreed                         | [growth-plan.md](growth-plan.md)                   |

`seo-auditor`, `local-seo-strategist` and `aeo-geo-strategist` audit against this file.

---

## 1. The strategic frame — three demand pools, not one

Every page on this site must belong to exactly one of these. A page that serves two serves neither.

| Pool                       | Searcher                                      | Intent           | Money page                | Winning move                                 |
| -------------------------- | --------------------------------------------- | ---------------- | ------------------------- | -------------------------------------------- |
| **A. Transactional local** | "מצלמות אבטחה תל אביב", "התקנת אזעקה לבית"    | ready to buy     | service × city, solutions | proximity + proof + speed of contact         |
| **B. Informational**       | "כמה עולה מצלמת אבטחה", "קווית או אלחוטית"    | researching      | `/guides/`, `/pricing/`   | the best answer on the page, not the longest |
| **C. Flagship B2B**        | "ליווי פרויקטים אבטחה בבנייה", יזמים / קבלנים | high-value, rare | `/construction/`          | expertise depth; near-zero competition       |

**Pool C is the asymmetric bet.** Volume is low, competition is close to nonexistent, and one lead is
worth dozens of Pool A leads. It is under-invested relative to its value. Pool B is the AEO engine
and the top of the funnel that feeds A. Pool A is the most competitive and the least defensible —
never let it eat the whole roadmap.

---

## 2. The silo architecture

Five silos. Every content route belongs to one. Cross-silo links are deliberate, not incidental.

```
                              /  (homepage — the hub of hubs)
                              │
   ┌────────────┬─────────────┼──────────────┬──────────────┐
   │            │             │              │              │
/services/  /solutions/  /service-areas/  /guides/     /construction/
 (WHAT)     (WHO/WHERE)    (WHERE)        (WHY/HOW)     (FLAGSHIP)
   │            │             │              │              │
 6 pages     6 pages      10 pages       10 pages      1 page + guides
```

### The linking contract

Each rule below is testable. Since 2026-11-14 `scripts/link-graph-check.mjs` asserts rules 3 and 6
in every build (`postbuild`, and a named CI step); `/internal-linking` audits and fixes the rest.

1. **Every hub links down to every one of its spokes.** No exceptions, no "top 3" — all of them.
2. **Every spoke links back up to its hub** via breadcrumbs and at least one in-copy link.
3. **Every spoke links sideways to its siblings** with descriptive Hebrew anchors. Sibling order
   must be **relevance-ordered, not array-ordered** — array order starves whatever sits last
   (this bit `access-control` and `infrastructure`; backlog §9). In the small clusters — the six
   services (with `/construction/`), the six solutions and the ten cities — every spoke links
   **all** its siblings, the most relevant first (since 2026-11-14). A guide links only the guides
   that genuinely follow from it (rule 4) — two to four each today. The floor everywhere is **two
   sibling links**, with no upper bound: below it, `scripts/link-graph-check.mjs` (`MIN_SIBLINGS`)
   fails the build.
4. **Cross-silo links are one-directional and intent-following:**
   - service → the cities where it is offered (down-funnel)
   - city → the services offered there (down-funnel)
   - guide → the service or solution it explains (down-funnel, in-copy, never a bare link block)
   - solution → services + the flagship where relevant
   - **guides never link to other guides for their own sake** — only when the second guide genuinely
     answers a question the first raised.
5. **Site chrome must reach every silo hub.** `/service-areas/` was an island reachable from no
   navigation for the site's first months — eleven routes with zero internal entry. Navbar and
   footer coverage is a hard gate, not a nicety.
6. **Zero orphans in `out/`.** Asserted in the build gate, not assumed — by
   `scripts/link-graph-check.mjs` since 2026-11-14 (`postbuild`, `npm run links:check`, and a named
   CI step). It fails the build on an orphaned indexable page; on a link to a missing route, a
   redirect source, a slashless or relative href, or a page that is not self-canonical; and on a
   service, city, solution or guide page with fewer than 4 content links from other pages
   (`MIN_CONTENT_SOURCES`) or fewer than 2 sibling links. `/404/`, `/contact/thank-you/` (both
   noindex) and the flagship's canonicalised `/services/` twin are linked from nowhere by design.

### Why silos and not a flat site

Israeli local search for this category is dominated by aggregators and by installers with older,
larger domains. A flat 47-page site competes on domain strength. A properly siloed site concentrates
internal link equity into 5 hub pages and lets each hub push authority to its spokes. On a small
domain, internal architecture is the only link lever fully under our control.

---

## 3. Keyword clustering

### The one-page rule

**One cluster → one page. Always.** A cluster is a set of queries with the same intent and the same
ideal answer. If two pages could plausibly rank for the same cluster, one of them is wrong and must
be merged, differentiated, or canonicalised away.

This has already bitten once and the resolution is the precedent: `/services/construction-guidance/`
and `/construction/` targeted the same cluster; the service page now canonicalises to
`/construction/` and is excluded from the sitemap, and since 2026-11-14 nothing on the site links to
it (`serviceHref()` in `lib/utils.ts`). Same disease, same treatment, every time.

### The intent ladder

Cluster pages are chosen by where the searcher is on this ladder, not by search volume:

| Rung | Query shape                  | Page type      | CTA temperature        |
| ---- | ---------------------------- | -------------- | ---------------------- |
| 5    | "התקנת מצלמות אבטחה \[עיר]"  | service × city | call now               |
| 4    | "מצלמות אבטחה לבית פרטי"     | solution       | call / quote           |
| 3    | "מערכת אזעקה לעסק — מה צריך" | service        | quote                  |
| 2    | "כמה עולה מערכת מצלמות"      | pricing        | survey booking         |
| 1    | "קווית או אלחוטית — מה עדיף" | guide          | soft — link to service |

**Do not put a rung-5 CTA on a rung-1 page.** A hard "חייגו עכשיו" at the top of a research guide
raises bounce and teaches Google the page does not satisfy the query.

### The cannibalisation register

Before any new page ships, the author states in the PR/commit body:

1. The primary query cluster, in one line.
2. The single existing page closest to it.
3. Why both should exist — in one sentence a skeptic would accept.

If (3) cannot be written, the page does not ship. It becomes a section on the existing page.

---

## 4. Local SEO strategy

### The NAP surface

Name / phone / hours / coverage flow from **one** place —
`roster/sites/visionsecurity.json` → `site.config.json` → `lib/site.ts`. A phone number typed into a
component is a bug, and a phone number that differs across the web is a ranking problem.

**The blocker: there is no street address anywhere in the manifest.** `schema.sameAs` is `[]`.
Consequences, stated plainly so nobody rediscovers them:

- The business node (`HomeAndConstructionBusiness`, schema-graph.md §3) **cannot** carry a
  `PostalAddress`. This is a data gap, not a code defect — do not "fix" it by inventing one. Since
  the type became a valid LocalBusiness subtype (2026-11-14), Google's Rich Results Test reports the
  missing `address`; that is expected until business-facts.md §A1 is answered.
- Google Business Profile can operate as a **service-area business** without a public address, but
  it still requires a verified address privately. **GBP verification is the single highest-leverage
  unblocked local action available**, and it is owner work, not code work.
- Without GBP, map-pack presence is impossible regardless of what the site does. No amount of on-page
  local SEO substitutes for it. Say this to the owner in these words.

### The service × city matrix, and its cap

6 services × 10 cities = 60 theoretically possible pages. **Ship a service × city page only when it
passes the doorway test in [content-standards.md](content-standards.md) §2** — at least three
city-specific truths that would be wrong for any other city.

The current ten city pages were regenerable by find-and-replace: the only difference between them was
the city name interpolated seven times, producing exactly two word counts (434 for one-word names,
441 for two-word names). That is the definition of a doorway page. They have since been rebuilt on
real substance; the number is kept here as the standing cautionary tale.

**Expansion cap: do not add an 11th city until all 10 pass the doorway test.** Coverage breadth with
no local substance is a liability, not an asset. Status 2026-11-14: all ten pass the mechanical
check (`scripts/doorway-check.mjs`, run by hand); the per-city business facts in business-facts.md
§F are still 🔶.

### Hebrew local grammar

The ב prefix is not blind string concatenation: a name that carries the definite article drops it
(«השרון» → «בשרון»), a name whose ה is a root letter keeps it («בהרצליה», «בהוד השרון»), and a ב in
front of a list prefixes only its first item. Interpolated coverage strings shipped «בהשרון», a ב on
a whole list and a ב on the nationwide line until 2026-11-14. The core areas now carry typed ב-forms
in `lib/site.ts` (`IN_AREA`, `IN_CORE_AREAS`); never put ב in front of
`CORE_AREAS_LINE`, `SITE.coverageLine` or `NATIONWIDE_LINE`. Every generated location string gets
read aloud by a Hebrew speaker before it ships. See `/local-seo-il` for the rule set.

---

## 5. AEO / GEO — being the answer, not just a result

Answer engines (AI Overviews, ChatGPT, Perplexity, Claude) do not rank pages. They **retrieve,
extract and attribute**. Three things have to be true, in order, and failing any one makes the other
two irrelevant.

### 5.1 Reachability — can the engine fetch the page?

- `app/robots.ts` allows `*` plus an explicit allow-list of eleven AI user agents. That block is
  **declarative, not enforcing** — `User-agent: *` already permits them.
- **Cloudflare can prepend a managed block at the zone edge that overrides everything in the repo.**
  It did exactly that across this fleet until 2026-08. Nothing in the codebase can undo it.
- **Therefore: never infer the live policy from `app/robots.ts`.** Verify on the wire, every time:

  ```bash
  curl -sS -H 'Cache-Control: no-cache' "https://visionsecurity.co.il/robots.txt?cb=$RANDOM"
  ```

- Retrieval bots (`OAI-SearchBot`, `ChatGPT-User`, `Claude-User`, `Claude-SearchBot`,
  `PerplexityBot`, `Perplexity-User`) are the ones that produce citations. Blocking them is
  self-harm for a lead-gen site. Training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`,
  `Applebot-Extended`, `CCBot`) bring no direct citation benefit; we allow them because there is
  nothing proprietary here and no cost to serving them. That trade-off is deliberate and reversible
  by the owner — it is a zone setting, not a code change.

### 5.2 Extractability — can it lift a clean answer?

Every page that answers a question carries an **answer block** directly under a question-form `<h2>`:

- **40–60 words.** Not 30, not 120. Long enough to be complete, short enough to quote whole.
- **Self-contained.** No "as mentioned above", no pronoun whose referent is in a previous paragraph.
- **Direct answer in the first sentence.** Qualifications after, never before.
- **Plain declaratives.** No marketing voice inside the block — an extractor rewriting our copy is a
  worse outcome than an extractor quoting it.

Supporting structure that materially improves extraction:

- **Tables** for comparisons (wired vs wireless, resolution tiers, cost drivers). Answer engines
  parse tables reliably and quote them intact.
- **Ordered lists** for processes; **unordered** for criteria.
- **`FAQPage` JSON-LD matched to visible FAQs.** Schema whose Q&A does not appear on the page is a
  spam signal. And **never duplicate the same FAQ set across two URLs** — the overlaps between
  routes were resolved on 2026-08-30, and `scripts/faq-duplication-check.mjs` fails CI on any new
  one (0 accepted overlaps; schema-graph.md §4).

### 5.3 Attribution — will it name us?

This is where the site is weakest, and it is not a content problem.

| Signal                    | Status | Note                                                                                                                                            |
| ------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `llms.txt`                | ✅     | `public/llms.txt` — English index of services, solutions, guides, pricing                                                                       |
| Entity `@type`            | ✅     | `HomeAndConstructionBusiness` since 2026-11-14 — before that, `SecuritySystemInstaller`, not a schema.org type                                  |
| Entity `name`             | ✅     | the English brand `Vision Security` as `name`, the Hebrew brand as `alternateName` — deliberate, for entity matching; the site itself is Hebrew |
| Entity `description`      | ✅     | built in `lib/structured-data.ts` from `lib/site.ts`: services, coverage, the 24/7 line, warranty and free survey — every fact ✅               |
| Entity `image`            | ✅     | from the manifest OG asset                                                                                                                      |
| Entity `logo`             | ✅     | the owner's on-light lockup, `/brand/logo-on-light.png` (since 2026-11-14)                                                                      |
| **`sameAs`**              | ❌     | **empty array — the single biggest GEO blocker**                                                                                                |
| Named author              | ❌     | guides are authored by the organisation; no person exists to attribute to                                                                       |
| `dateModified`            | ✅     | on guides via `articleJsonLd`                                                                                                                   |
| Third-party corroboration | ❌     | no citations, no directory listings, no reviews an engine can cross-check                                                                       |

**Why `sameAs: []` is the top blocker.** An answer engine deciding whether to name a business is
performing entity resolution: it wants the same entity asserted in more than one place. With an empty
`sameAs`, no street address, and no third-party citations, "Vision Security" is a claim this website
makes about itself and nothing corroborates. Every other GEO tactic is downstream of fixing that.

**The unblock sequence, in strict order** (all owner-gated, all cheap):

1. Google Business Profile, verified. → address privately held, map-pack eligibility, review surface.
2. Facebook + Instagram business pages. → two `sameAs` entries.
3. Israeli directory listings with **byte-identical NAP**. → corroboration.
4. Then, and only then, populate `schema.sameAs` in the roster.

### 5.4 Freshness and authorship

- Guides carry `datePublished` / `dateModified`. **`dateModified` must reflect a real edit.**
  Bumping it without changing content is fabrication of a freshness signal — same class of problem as
  a fabricated review.
- Author is the **business entity by `@id`** until a real named person is confirmed
  (business-facts.md §B). Inventing "מאת יוסי כהן, מומחה אבטחה" to look more citable is exactly the
  kind of shortcut this document exists to forbid.

---

## 6. What we will not do

Stated so nobody has to relitigate it:

- **No fabricated reviews, ratings, or `aggregateRating`.** A Google policy violation, not a style
  choice. `data/testimonials.ts` currently holds five invented testimonials that render on `/` and
  `/reviews/`; they are deliberately **outside** the JSON-LD graph and must never enter it. That
  boundary is the difference between a content debt and a manual action.
- **No doorway pages.** No service × city page that survives a find-and-replace.
- **No keyword-stuffed Hebrew.** Reads badly, converts badly, and modern rankers do not reward it.
- **No AI-generated bulk content** to inflate page count. The site's advantage is specificity that
  only this business can supply.
- **No hidden text, no cloaking, no geo-swapped indexable content** (see
  [mobile-ux-and-personalization.md](mobile-ux-and-personalization.md) §7).
- **No exact-match anchor spam** in internal links. Descriptive Hebrew anchors, varied naturally.

---

## 7. Leading indicators

Rankings and traffic are lagging and noisy at this size. Track these instead, monthly:

| Indicator                                     | Why it leads                                     |
| --------------------------------------------- | ------------------------------------------------ |
| Indexed routes vs `sitemap.xml` `<url>` count | catches the silent absence of a new static route |
| Orphan count in `out/`                        | architecture regressions surface here first      |
| Pages clearing their word floor               | direct proxy for doorway risk                    |
| Pages with a valid answer block               | AEO surface coverage                             |
| `sameAs` entries                              | entity resolution progress                       |
| GSC impressions on question-form queries      | AEO traction before clicks appear                |
| Calls + WhatsApp + form submits, by page      | the only number that pays for any of this        |

**`app/sitemap.ts`'s `staticPaths` array is hand-maintained.** A new static route builds fine and is
silently missing from the sitemap. Sitemap-vs-export parity is asserted in CI
(`.github/workflows/ci.yml`, in both directions) for exactly this reason.

---

## 8. Owner-gated — nothing in code unblocks these

1. **Google Business Profile verification.** Blocks the map pack, reviews, and entity corroboration.
2. **A street address decision** — publish, or formally accept service-area-only. Blocks
   `PostalAddress` and part of §5.3.
3. **Social profile URLs.** Blocks `sameAs`.
4. **Real reviews.** Blocks removing the fabricated testimonials without leaving a hole, and blocks
   `AggregateRating` permanently until sourced.
5. **A named person** — owner or lead technician, with a bio. Blocks author attribution and most of
   [eeat-and-trust.md](eeat-and-trust.md).
6. **Real project photography with client consent.** Blocks case studies and the before/after gallery.

Track every one of these in [business-facts.md](business-facts.md). Never present an unconfirmed
value as fact to close a gap.
