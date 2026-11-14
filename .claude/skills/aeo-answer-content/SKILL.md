---
name: aeo-answer-content
description: Answer-engine and LLM-citability layer for וויז'ן סקיוריטי — the live robots.txt (verify it on the wire: the Cloudflare managed block that once blocked the training bots is a zone setting the owner controls), the 40–60 word answer block under a question-form H2 (34 required routes pass, checked in CI), one FAQPage owner per question (scripts/faq-duplication-check.mjs), an entity node with description, image and logo but no address and empty sameAs, keeping public/llms.txt accurate, and freshness/authorship signals. Use when making a page quotable by AI Overviews, ChatGPT or Perplexity. Triggers: "AEO", "GEO", "AI Overviews", "llms.txt", "will an LLM cite this", "answer block", "AI crawlers", "למה ChatGPT לא מזכיר אותנו", "featured snippet".
---

# Answer-engine optimization

The question is not "does this rank" but **"can an assistant reach this page, parse it, and prefer to
quote it?"** Three gates, in that order. As of 2026-11-14 the site is reachable (gate 1 — but see
the caveat), extractable on every required route (gate 2), and carries the gate-3 content this skill
once listed as missing: the ten guides.

## Gate 1 — reachability. Verify, never assume.

`app/robots.ts` writes `User-Agent: *` `Allow: /` plus an explicit allow block for eleven AI
crawlers (fleet policy: the retrieval bots and the training bots alike). It is **not necessarily what
serves**: Cloudflare can prepend a managed block at the edge, and the repo's output is then appended
_below_ it. Fetch it live, every time:

```bash
curl -sS -H 'Cache-Control: no-cache' "https://visionsecurity.co.il/robots.txt?cb=$RANDOM"
```

Fetched 2026-11-14, the served file was exactly the repo's output — no managed block:

```
User-Agent: *
Allow: /

User-Agent: OAI-SearchBot
User-Agent: ChatGPT-User
User-Agent: Claude-User
User-Agent: Claude-SearchBot
User-Agent: PerplexityBot
User-Agent: Perplexity-User
User-Agent: GPTBot
User-Agent: ClaudeBot
User-Agent: Google-Extended
User-Agent: Applebot-Extended
User-Agent: CCBot
Allow: /

Host: https://visionsecurity.co.il
Sitemap: https://visionsecurity.co.il/sitemap.xml
```

So on that date every crawler, the training bots included, was allowed. Earlier the zone's managed
block (`Content-Signal: search=yes,ai-train=no,use=reference`, then `Disallow: /` for Amazonbot,
Applebot-Extended, Bytespider, CCBot, ClaudeBot, Google-Extended, GPTBot, meta-externalagent and
others) blocked the training and bulk-corpus fetchers while leaving the retrieval bots open — across
the fleet until 2026-08, says the comment in `app/robots.ts`. **No repo change alters the
managed block**: it is a zone setting (Cloudflare dashboard → the zone → AI Crawl Control), and the
AI-crawler policy is the owner's decision (`docs/business-facts.md` §H). It can return without any
commit — document the toggle, never assume its state, and re-run the curl above before reporting
the stance.

Same edge caveat as `public/_headers`: static export forbids `headers()` and `redirects()`, so
everything crawler-facing except `robots.txt`'s tail lives outside the repo.

## Gate 2 — extractability. ✅ Answer blocks on every required route.

An answer engine lifts a **contiguous, self-contained span**. Until August 2026 the site produced
none: every real question sat inside a FAQ `<summary>`, never under a heading, and every answer was
under 40 words. Since the August growth-plan passes (and, for the six newer guides, 2026-11-13) every
service page, `/construction/`, every city page, every solution page, every guide and `/pricing/`
opens with a question-form `<h2>` and a 40–60-word answer (`answerQuestion` / `answer` in
`data/*.ts`). The check runs over `out/` and is a named CI step:

```bash
node scripts/answer-block-check.mjs
# Answer blocks: 34/34 required routes pass (40–60 words).   ← 2026-11-14
```

It reports `/`, `/about/`, `/contact/`, `/faq/`, `/gallery/`, `/guides/` and `/reviews/` for
information only. The general FAQ answers in `data/faqs.ts` stay short, as accordion answers do; on
those pages the answer block is the unit to lift, not the FAQ line.

### The answer block

Every service page, city page, solution page, guide, `/pricing/` and the construction page opens
with one:

- Directly under a **question-form `<h2>`**, not a `<summary>`.
- **40–60 words.** Shorter reads thin; longer stops being liftable.
- **Complete in the first sentence.** No "זה תלוי בכמה גורמים" preamble.
- Self-contained — no pronoun pointing outside the block, because the block is what gets quoted.
- Carries the concrete number, range or duration where one honestly exists — and only one
  `docs/business-facts.md` confirms (no price and no lead time until §E; a job duration only where
  §E1 confirms one — today only a standard home installation, usually one working day).

```
## מתי צריך לשלב מערכת אבטחה בפרויקט בנייה?
בשלב השלד, לפני סגירת הקירות. תכנון תשתית המתח הנמוך בשלב הזה חוסך שבירת קירות
וחיווט גלוי בהמשך, ומאפשר להתקין מצלמות, אזעקה ובקרת כניסה לפי מפרט אחד.
כשמשלבים אחרי הגמר, העלות הכפולה נובעת מהתשתית — לא מהציוד.
```

Other liftable shapes this business can support honestly: a **definition** ("תשתית מתח נמוך היא…"), a
**comparison table** (חוטי מול אלחוטי — התקנה, שבירות, אמינות, גיבוי, מתי כל אחד נכון), and a **spec
list** (מה נדרש כדי לצפות מהנייד).

**Rendering rule:** the answer must be in the HTML at first paint. `FaqAccordion` already satisfies
this — it uses native `<details>` with **zero client JS** (`FaqAccordion.tsx:10,32-44`), so every
answer ships in the DOM and is merely collapsed. **Keep that property.** Never replace it with a
JS-driven accordion that mounts content on open.

## Gate 3 — worth citing

An assistant picks the source that answers most precisely. The site's general cost answer
(`data/faqs.ts:8-12`) still contains **no number** — "המחיר תלוי במספר המצלמות, סוג הציוד ומורכבות
ההתקנה." — and must not until `docs/business-facts.md` §E confirms a price. Until then the
precision comes from decomposition: the cost guide, `/pricing/` and each service's `costDrivers`.

The flagship is the asset. `data/services.ts:12-99` describes construction-phase project management —
entering at תכנון/שלד, coordinating with the קבלן and מנהל העבודה, one מפרט across the build. Nobody
else in this trade publishes a real answer to _when_ security infrastructure should enter a build, or
what late integration actually costs. That is a citable, defensible, first-party answer that costs
nothing to write truthfully.

The content this section once listed as missing now ships as the ten guides under `/guides/`
(`data/guides.ts`; four since 2026-08-30, six more since 2026-11-13), each with at least one table:

1. **When to integrate during construction** — `security-infrastructure-in-new-construction`, with
   `/construction/`.
2. **חוטי מול אלחוטי** as a table — `wired-vs-wireless-security-cameras`.
3. **What determines an installation quote** — `what-affects-security-camera-cost`, `/pricing/` and
   the services' `costDrivers`.
4. **Recording and storage** — `how-a-security-camera-system-works` (the recorder, the disk, what
   happens when the internet or the power drops).
5. **What low-voltage infrastructure means** — `what-is-low-voltage-infrastructure`.

One genuinely useful comparison table earns more citations than ten reassuring pages. A new guide
goes through `/new-article`.

## Duplicate answer markup — ✅ resolved, and enforced

Two URL pairs used to publish the same `FAQPage`. Both are fixed:

- `/` emits no `FAQPage` since 2026-08-30. It still renders the general FAQ, but `/faq/` owns the
  markup (the comment at the end of `app/page.tsx` says why).
- `/services/construction-guidance/` canonicalises to `/construction/` and emits `BreadcrumbList`
  only; `/construction/` owns the flagship's `Service` and `FAQPage` nodes, and its `Service` node
  carries the `/construction/` URL (`serviceJsonLd(service, { url })`,
  `app/construction/page.tsx:267`).

`scripts/faq-duplication-check.mjs` is a named CI step: on 2026-11-14 it scanned 24 `FAQPage` nodes
with 0 accepted overlaps. Two URLs claiming the same answers split attribution and give a retrieval
engine no reason to prefer either — one URL owns each answer, and the other links to it.

## Entity clarity

An assistant resolves "וויז'ן סקיוריטי" by cross-referencing sources. The `@id`
`https://visionsecurity.co.il/#business` node, emitted on every page from `app/layout.tsx:105`, is a
`HomeAndConstructionBusiness` (the roster's `schema.type`). Since 2026-08-17 it ships a
`description` — built in `lib/structured-data.ts` from `lib/site.ts`, because the manifest's
`tagline` and `shortPitch` are `null` (`site.config.json:11-12`) — and an `image` (the OG card).
Since 2026-11-14 it also ships a `logo` (`/brand/logo-on-light.png`, a plain URL) and an emergency
`contactPoint`.

Still missing, and both owner-blocked: **no `address`** (`docs/business-facts.md` §A1 — never invent
one; Google's Rich Results Test reports it missing until then) and **no `sameAs`**
(`site.config.json:45` is `[]`, §B) — the kit prunes empty fields. The next high-value step is the
owner's to supply: the Google Business Profile URL, added to `schema.sameAs` in the roster manifest.
Name, phone and description must then be byte-identical across the schema, the visible copy and
every off-site profile — see `/local-seo-il` §9.

## llms.txt — ships; keep it accurate

`public/llms.txt` has shipped since 2026-08-30 and answers on the live site. It is English on
purpose (see `/i18n-bilingual`): a plain-language map — who the business is, the services, the
solutions and the guides with their canonical URLs, coverage and the phone. It is hand-maintained and
copied verbatim into `./out`; CI fails any `https://visionsecurity.co.il/…` URL it lists that the
export lacks. **Do not replace it — edit it.** Every fact in it must stay in step with
`docs/business-facts.md` and `lib/site.ts`; a new route or a renamed slug means editing it in the
same commit. Short and factual: it is a pointer file, not a second website, and not a workaround for
any crawler the zone blocks.

## Freshness and authorship

- **Only the ten guides carry dates and an author.** Each guide's `datePublished` / `dateModified`
  in `data/guides.ts` flows into its byline, its `Article` node and its sitemap `lastmod`; the author
  and publisher are the business entity by `@id`, because no named person is confirmed
  (`docs/business-facts.md` §B). Assistants discount undated, unattributed content — and a
  `dateModified` must move only when the guide's content really changes.
- `app/sitemap.ts` gives `lastmod` to the guides only (since 2026-11-14); the 35 other URLs carry
  none. Until then every URL was stamped with the build time on every build — noise, not a
  freshness signal, and crawlers learn to ignore it.
- `components/layout/Footer.tsx:32` hardcodes `const year = 2026; // updated per release` — a manual
  staleness clock.
- Never invent a byline. `docs/business-facts.md` is where a real named author gets confirmed; a
  fabricated one is a worse trust signal than none.

## The testimonials problem

`data/testimonials.ts` ships **five invented 5-star testimonials** carrying
`TODO(client): replace with real, verified Google reviews` (`:5`). They render live on the homepage
(`app/page.tsx:72`) and on `/reviews/` (`app/reviews/page.tsx:52`).

The one saving grace: a repo-wide grep for `aggregateRating` and `"Review"` returns **nothing** — they
are visible copy only, never structured data. **Never mark these up.** `Review`/`AggregateRating`
JSON-LD over fabricated reviews is a rich-results manual-action trigger and a consumer-protection
exposure. Replacing them with real reviews is a `docs/business-facts.md` blocker, not a code task.

## Checklist

- [ ] Live `robots.txt` fetched this session and the stance recorded — not assumed from `app/robots.ts`.
- [ ] Each service page, city page, solution page, guide, `/pricing/` and `/construction/` opens with
      a 40–60 word answer under a question-form `<h2>` (`node scripts/answer-block-check.mjs`).
- [ ] Answers ship in the HTML at first paint (`<details>`, not JS-mounted).
- [ ] Each answer is comprehensible with zero surrounding context and carries a number where one
      exists and is confirmed.
- [ ] At least one comparison table exists that competitors do not have (every guide has one).
- [ ] No `FAQPage` is published at two URLs over the same items (`node scripts/faq-duplication-check.mjs`).
- [ ] The `#business` node has `description`, `image` and `logo` (✅) and `sameAs` (🔶 owner-blocked).
- [ ] `public/llms.txt` accurate after this change, every URL it lists in the export.
- [ ] Dates are per-entity, not `new Date()` on every build (✅ since 2026-11-14).

## Gotchas

- Never fabricate a date, an author, a price or a review to look authoritative.
- Never mark up in `FAQPage` an answer that is not rendered on that page.
- Never add `aggregateRating` while `data/testimonials.ts` is invented.
- Gate 1 first, always — but note the nuance here: even while the zone's managed block was on, the
  retrieval bots stayed open, so on-page AEO work on this site is **not** blocked the way a blanket
  "AI crawlers are banned" reading would suggest.
