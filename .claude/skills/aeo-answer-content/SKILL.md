---
name: aeo-answer-content
description: Answer-engine and LLM-citability layer for וויז'ן סקיוריטי — the live Cloudflare managed robots.txt that blocks ClaudeBot/GPTBot/Google-Extended but leaves the retrieval bots open, the 40–60 word answer block under a question-form H2, the FAQPage duplicated across two URL pairs, an entity node with no description/image/sameAs, the missing llms.txt, and freshness/authorship signals. Use when making a page quotable by AI Overviews, ChatGPT or Perplexity. Triggers: "AEO", "GEO", "AI Overviews", "llms.txt", "will an LLM cite this", "answer block", "AI crawlers", "למה ChatGPT לא מזכיר אותנו", "featured snippet".
---

# Answer-engine optimization

The question is not "does this rank" but **"can an assistant reach this page, parse it, and prefer to
quote it?"** Three gates, in that order. Vision Security passes gate 1 partially, fails gate 2
completely, and has one genuine gate-3 asset nobody in the trade is using.

## Gate 1 — reachability. Verify, never assume.

`app/robots.ts` (13 lines, `allow: "/"`) is **not what serves.** Cloudflare prepends a managed block
at the edge and the repo's output is appended _below_ it. Fetched live from this repo's domain:

```bash
curl -sS https://visionsecurity.co.il/robots.txt
```

```
User-agent: *
Content-Signal: search=yes,ai-train=no,use=reference
Allow: /

Disallow: /   →  Amazonbot · Applebot-Extended · Bytespider · CCBot · ClaudeBot
                 CloudflareBrowserRenderingCrawler · Google-Extended · GPTBot · meta-externalagent
# END Cloudflare Managed Content

User-Agent: *
Allow: /
Host: https://visionsecurity.co.il
Sitemap: https://visionsecurity.co.il/sitemap.xml
```

Read the block list precisely, because the common summary of it is wrong here:

- **Blocked:** the _training_ and _bulk-corpus_ fetchers — GPTBot, Google-Extended, CCBot, Bytespider,
  Amazonbot, Applebot-Extended, meta-externalagent — **plus ClaudeBot**, which is Anthropic's
  crawler.
- **Not blocked:** `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-User`, `Claude-SearchBot`.
  They are absent from the managed list, so the opening `User-agent: * / Allow: /` covers them.
- `Content-Signal: search=yes, ai-train=no, use=reference` is a declaration of terms, not enforcement.

**So live-retrieval citation is available today** — ChatGPT browsing, Perplexity and AI Overviews'
retrieval path can all fetch these pages. Training and Gemini grounding are off. That is a coherent
stance and worth leaving alone unless the owner says otherwise. **No repo change alters any of it**:
the managed block is a zone setting (Cloudflare dashboard → the zone → AI Crawl Control). If the
owner wants ClaudeBot allowed, that is a dashboard action — document it, do not assume it happened,
and re-run the curl above before reporting the stance.

Same edge caveat as `public/_headers`: static export forbids `headers()` and `redirects()`, so
everything crawler-facing except `robots.txt`'s tail lives outside the repo.

## Gate 2 — extractability. Currently: nothing extractable.

An answer engine lifts a **contiguous, self-contained span**. The site does not currently produce one.

**There is no question-form heading anywhere.** A repo-wide grep for a `?` inside `<h1|h2|h3>` returns
exactly one hit — `app/services/[slug]/page.tsx:124`, `רוצים הצעת מחיר?`, which is a CTA. Every real
question on the site lives inside a `<summary>` element, not a heading
(`components/sections/FaqAccordion.tsx:36-42`).

**Every answer is too short.** Measured on `data/faqs.ts`:

| Words | Question                                   |
| ----- | ------------------------------------------ |
| 24    | כמה עולה להתקין מצלמות אבטחה?              |
| 23    | אתם עובדים גם עם קבלנים ויזמים בזמן בנייה? |
| 17    | יש אחריות על ההתקנה?                       |
| 15    | כמה זמן לוקחת התקנה?                       |
| 14    | חוטי או אלחוטי — מה עדיף?                  |
| 12    | מאיזה מרחק אפשר לצפות במצלמות?             |
| 12    | באילו אזורים אתם נותנים שירות?             |

All seven sit below the 40-word floor. Per-service FAQs in `data/services.ts` are the same length.
Short answers read as thin and get passed over for a competitor's paragraph.

### The answer block

Every service page, city page and the construction page should open with one:

- Directly under a **question-form `<h2>`**, not a `<summary>`.
- **40–60 words.** Shorter reads thin; longer stops being liftable.
- **Complete in the first sentence.** No "זה תלוי בכמה גורמים" preamble.
- Self-contained — no pronoun pointing outside the block, because the block is what gets quoted.
- Carries the concrete number, range or duration where one honestly exists.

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

An assistant picks the source that answers most precisely. The site's cost answer
(`data/faqs.ts:8-11`) contains **no number** — "המחיר תלוי במספר המצלמות, סוג הציוד ומורכבות ההתקנה."
Asked "כמה עולה להתקין מצלמות אבטחה", no assistant quotes that.

The flagship is the asset. `data/services.ts:9-42` describes construction-phase project management —
entering at תכנון/שלד, coordinating with the קבלן and מנהל העבודה, one מפרט across the build. Nobody
else in this trade publishes a real answer to _when_ security infrastructure should enter a build, or
what late integration actually costs. That is a citable, defensible, first-party answer that costs
nothing to write truthfully.

Content that would earn citations here, in priority order:

1. **When to integrate during construction** — by build stage, with the cost logic.
2. **חוטי מול אלחוטי** as a table, not a 14-word FAQ line (`data/faqs.ts:22-25`).
3. **What determines an installation quote** — camera count, cable runs, existing conduit — turning
   "תלוי" into a decomposition the reader can apply.
4. **Recording retention** by storage size, replacing the current "בדרך כלל שבועות"
   (`data/services.ts:70-73`).
5. **What a low-voltage installation to standard means**, referenced from `data/services.ts:183-185`.

One genuinely useful comparison table earns more citations than ten reassuring pages.

## Duplicate answer markup — fix before adding more

The same `FAQPage` is published at two URLs, twice over:

- `app/page.tsx:36` and `app/faq/page.tsx:32` both emit `faqPageJsonLd(faqs)` over the **identical
  seven** items, and both render them (`page.tsx:31-34`, `faq/page.tsx:30`).
- `app/construction/page.tsx:187` and `app/services/[slug]/page.tsx:170` both emit
  `faqPageJsonLd(service.faqs)` for `construction-guidance`, and both emit `serviceJsonLd(service)`
  — whose `url` is hardcoded to `/services/construction-guidance/`
  (`node_modules/@ishub/site-kit/src/seo/index.ts:128`) **from both pages**. `/construction/` therefore
  publishes a `Service` node pointing at a different URL.

Two URLs claiming the same answers split attribution and give a retrieval engine no reason to prefer
either. Decide which URL owns each answer, and let the other link to it.

## Entity clarity

An assistant resolves "וויז'ן סקיוריטי" by cross-referencing sources. The `@id`
`https://visionsecurity.co.il/#business` node (`app/layout.tsx:93`) currently ships **no
`description`** (`tagline` and `shortPitch` are `null`, `site.config.json:11-12`), **no `image` or
`logo`** (`lib/structured-data.ts:16-20` passes neither), **no `address`**, and **no `sameAs`**
(`site.config.json:53` is `[]`) — the builder prunes empties at `seo/index.ts:19-27`. There are no
other sources to cross-reference, and no picture for a card.

Cheapest high-value fixes, in order: populate `shortPitch` in the roster manifest; pass the existing
OG image (`site.config.json:61-73`) as `image` in `lib/structured-data.ts`; add the Google Business
Profile URL to `schema.sameAs`. Name, phone and description must then be byte-identical across the
schema, the visible copy and every off-site profile — see `/local-seo-il` §9.

## llms.txt — absent

**`public/llms.txt` does not exist.** `public/` holds only `.gitkeep`, `_headers` and `images/`.

If added: a plain-language map — who the business is, founded 2014, the six services with their
canonical URLs, the ten service areas, hours, phone `055-6601006`, and a pointer to the construction
answer. Short and factual; it is a pointer file, not a second website. It is copied verbatim into
`./out` by the static export, so no build wiring is needed. Note that its audience is the crawlers
gate 1 leaves open — it is not a workaround for the blocked ones.

## Freshness and authorship

- **No `datePublished`, `dateModified` or author exists anywhere** in the repo. Assistants discount
  undated, unattributed content.
- `app/sitemap.ts:16` sets `lastModified: new Date()` for **all 28 URLs on every build**. Every
  deploy claims every page changed. That is not a freshness signal, it is noise, and crawlers learn to
  ignore it. Real per-entity dates belong in `data/*` and should flow into both the sitemap and the
  page.
- `components/layout/Footer.tsx:19` hardcodes `const year = 2026; // updated per release` — a manual
  staleness clock.
- Never invent a byline. `docs/business-facts.md` is where a real named author gets confirmed; a
  fabricated one is a worse trust signal than none.

## The testimonials problem

`data/testimonials.ts` ships **five invented 5-star testimonials** carrying
`TODO(client): replace with real, verified Google reviews` (`:5`). They render live on the homepage
(`app/page.tsx:30`) and on `/reviews/` (`app/reviews/page.tsx:39`).

The one saving grace: a repo-wide grep for `aggregateRating` and `"Review"` returns **nothing** — they
are visible copy only, never structured data. **Never mark these up.** `Review`/`AggregateRating`
JSON-LD over fabricated reviews is a rich-results manual-action trigger and a consumer-protection
exposure. Replacing them with real reviews is a `docs/business-facts.md` blocker, not a code task.

## Checklist

- [ ] Live `robots.txt` fetched this session and the stance recorded — not assumed from `app/robots.ts`.
- [ ] Each service page, city page and `/construction/` opens with a 40–60 word answer under a
      question-form `<h2>`.
- [ ] Answers ship in the HTML at first paint (`<details>`, not JS-mounted).
- [ ] Each answer is comprehensible with zero surrounding context and carries a number where one exists.
- [ ] At least one comparison table exists that competitors do not have.
- [ ] No `FAQPage` is published at two URLs over the same items.
- [ ] The `#business` node has `description`, `image` and `sameAs`.
- [ ] `public/llms.txt` published and accurate, or explicitly deferred.
- [ ] Dates are per-entity, not `new Date()` on every build.

## Gotchas

- Never fabricate a date, an author, a price or a review to look authoritative.
- Never mark up in `FAQPage` an answer that is not rendered on that page.
- Never add `aggregateRating` while `data/testimonials.ts` is invented.
- Gate 1 first, always — but note the nuance here: the retrieval bots are open, so on-page AEO work
  on this site is **not** blocked the way a blanket "AI crawlers are banned" reading would suggest.
