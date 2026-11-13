# Content standards — the acceptance bar for Hebrew copy

`hebrew-copywriter`, `new-city`, `new-service` and `new-article` write against this file.
`seo-auditor`, `local-seo-strategist` and `eeat-trust-auditor` audit against it.

---

## 1. The depth bar

Measured 2026-08-16 from the built export. **Site chrome is ~169 words** on every page (the `/404/`
page total, which is chrome and nothing else), so "unique" below is the measured total minus that.

| Page type                                                     | Minimum unique words | Measured 2026-08-30 |
| ------------------------------------------------------------- | -------------------- | ------------------- |
| Homepage                                                      | 800                  | ✅                  |
| Service page                                                  | 450                  | **548–656** ✅      |
| City page                                                     | 350                  | **434–462** ✅      |
| Hub (`/services/` `/service-areas/` `/solutions/` `/guides/`) | 250                  | **253–386** ✅      |
| About                                                         | 500                  | **291** ❌          |
| Flagship (`/construction/`)                                   | 600                  | ✅                  |
| Article / guide                                               | 900                  | **919–1058** ✅     |
| Solution / property-type page                                 | 450                  | **488–537** ✅      |
| Pricing (`/pricing/`)                                         | 400                  | ✅                  |
| `/faq/`                                                       | no minimum           | **301**             |
| Legal, `/contact/`                                            | no minimum           | fine as-is          |

**Every measured page clears its floor except `/about/`** (291/500), which is blocked on owner facts —
a named owner, credentials, warranty (business-facts §B, §D). It is the last page below its bar and
**no amount of writing unblocks it**; padding it to reach 500 would defeat the point of the floor.

> `/faq/` moved 261 → 301 in the Sprint 2 pass, because two service-specific questions were replaced
> with general ones rather than deleted. Fixing a schema problem made the page longer, not shorter —
> that is the shape a content fix should have.

**"Unique" excludes anything rendered identically on another route.** A service page that reuses the
homepage's process steps gets no credit for those words.

Word count is a floor, not a goal. A 450-word page that says five specific true things beats a
900-word page that says one thing five ways.

---

## 2. The doorway test — mandatory for every city page

> Take the page. Replace the city name with a different city name. Is it now a correct, publishable
> page for that other city?
>
> **If yes, it is a doorway page and must not ship.**

**Enforced mechanically since 2026-08-30.** `scripts/doorway-check.mjs` removes every city name —
bare and with the ב/ל/מ/ה/ו/כ/ש prefixes — from all ten pages and compares what remains pairwise. Two
pages still near-identical once the names are gone differ _only_ by the name, which is the definition
above. It runs in CI.

```bash
npm run build && node scripts/doorway-check.mjs
```

**Current state (2026-08-30): passes.** 592–619 words remain per page after name removal, and no pair
exceeds 85% vocabulary overlap. Compare that spread with the pre-rebuild signature below — two
identical totals across ten pages — and the difference is the whole point.

**Fixed 2026-08-17 — the numeric proof of failure below is kept as the cautionary tale.** Before the
rebuild, the ten pages split into exactly two totals:

| Total words | Cities                                                                        |
| ----------- | ----------------------------------------------------------------------------- |
| 434         | גבעתיים · הרצליה · חולון · נתניה · רעננה — all **one-word** names             |
| 441         | תל אביב · רמת גן · כפר סבא · פתח תקווה · ראשון לציון — all **two-word** names |

The 7-word gap is the city name interpolated seven times. **Nothing else differs between them.**
`data/cities.ts` carries only `{ slug, name }`, and `app/service-areas/[city]/page.tsx` interpolates
that name into shared copy.

To pass, a city page needs at least **three** of these, and they must be true:

- Named neighbourhoods, streets or landmarks within the city.
- Building-stock specifics — new towers with conduit already run, 1960s–70s blocks needing surface
  trunking, ועדי בתים managing shared entrances, listed façades that constrain external cameras.
- A real job reference from that city (with the customer's permission).
- Travel and scheduling reality — genuine response time, whether same-week survey is real there.
- A city-specific FAQ that would read oddly anywhere else.
- Local regulatory reality — municipal permits for external cameras, ועד בית approval norms.

If none of those can be said truthfully about a city, **that city does not warrant a page.** Record it
in [business-facts.md](business-facts.md) §F rather than padding.

The same test applies to service pages with the service name swapped.

> **Fix the link graph first.** These eleven routes are unreachable from site chrome
> (`/internal-linking`). Deepening copy on a page nothing links to buys nothing.

---

## 3. Required blocks per page type

**Service page**

1. H1 = the service name, with the confirmed trust strip under the CTA row (`TRUST_FACTS` in
   `lib/site.ts`, owner line filtered out — CLAUDE.md §15 D19). No heading in the strip.
2. Answer block (§5) — what this service is, in 40–60 words, naming the brand, the service and the
   area (מרכז הארץ, גוש דן והשרון).
3. A «בקצרה» box straight under it (`service.atAGlance`): what is included, what the price is built
   from, the warranty, the area. This carries the scope + cost model + warranty triple without
   stretching the answer block.
4. What it involves concretely: equipment class, what a typical install covers, what is and isn't
   included. A realistic duration only once [business-facts.md](business-facts.md) §E1 confirms one.
5. **Per-service** "when you need this" — written for that service's actual buyer.
6. Process — may reuse `data/process.ts` but must add at least one service-specific step or caveat.
7. «כמה זה עולה — ממה נגזר המחיר» (`service.costDrivers`) — drivers, never a number until §E1 —
   linking `/pricing/` and the cost guide.
8. «מה לבדוק לפני שבוחרים מתקין» (`service.buyerChecklist`) — buyer advice the business itself
   meets; never a licence, insurance or standard point.
9. **Per-service FAQ**, 3–5 questions, feeding `FAQPage`.
10. Related services chosen by **relevance** (`RELATED_SERVICES` in `data/services.ts`), 2–3
    guides (`relatedGuides`) and 2–3 property types (`relatedSolutions`).
11. Links to the city pages.
12. CTA: call, WhatsApp, form.

**City page**

1. H1 = `מצלמות אבטחה ומערכות אזעקה ב{city}`.
2. Answer block — do we serve this city, how fast, what it involves.
3. Local substance — at least three items from §2.
4. Full service list with links.
5. Nearby cities (2–4 links).
6. City-specific FAQ, 2–3 questions.
7. CTA.

**Article / guide** (`/guides/[slug]/` — see `/new-article`). Paragraphs and bullets may carry
in-copy links as `[visible words](/internal/path/)`, rendered by `lib/inline-links.tsx`; internal
paths with a trailing slash only.

1. H1 = the question, verbatim.
2. Answer block in the first 60 words — the whole answer, before any preamble.
3. Body with question-form `<h2>`s.
4. At least one table or comparison a reader would screenshot.
5. Author byline + `datePublished` / `dateModified`.
6. Links to 2–3 services and 1–2 cities with descriptive anchors.
7. CTA.

---

## 4. Brand voice

- **Tone:** אמין · מקצועי · רגוע · ענייני · נגיש. Confident without hype.
- **Person:** "אנחנו" / וויז'ן סקיוריטי. Address the reader as "אתם".
- **Reading level:** clear for a homeowner aged 30–70; more technical depth is appropriate on the
  flagship pages, whose readers are professionals.
- **Favour:** תכנון נכון מההתחלה · בלי שבירות קירות · מפרט אחיד · ליווי אישי · חיווט נקי ·
  מחיר הוגן · שקט נפשי · טכנאים מוסמכים (once §D of business-facts is confirmed).
- **Avoid:** "זול", superlatives without evidence, exclamation spam, "המובילים בישראל", heavy jargon.
- **Do not sell with fear.** This is a security business, which makes fear-mongering both the easiest
  and the wrongest register — no burglary scare copy, no crime statistics, no implied threat. Sell
  planning, competence and שקט נפשי.
- **Emoji:** a `✓` inside a UI element is fine. Never in body copy.
- **Reference line for the register:** _"אבטחה שמתוכננת נכון — מהיסודות."_

### The flagship deserves its own register

**ליווי פרויקטים ואבטחה בבנייה** is written for יזמים, קבלנים and מנהלי עבודה. Their fear is schedule
slip, rework and a spec that fights the build — not burglary. Write to cost of change, coordination,
and one spec from planning to handover. It is the only offering a competitor cannot copy by buying the
same cameras, and the copy should treat it that way.

---

## 5. The answer block (AEO)

Every service page, city page and article opens with one. This is the unit an AI assistant or a
featured snippet lifts.

**Enforced mechanically since 2026-08-30** — `scripts/answer-block-check.mjs`, in CI. It finds the
first question-form `<h2>` on each route and measures the prose beneath it. Required on service, city,
guide and solution pages plus `/pricing/`; everything else is reported but never fails the build.

```bash
npm run build && node scripts/answer-block-check.mjs
```

**Current state: 28/28 required routes pass.** Nine of the ten city pages sat at 33–38 words — under
the floor — until the Sprint 2 pass; only Tel Aviv cleared it. They were extended using facts already
asserted in each city's own `buildingStock` and `localNote`, so nothing new was claimed.

> ⚠️ **One trap the checker had to be taught:** the `LeadCaptureSection` CTA heading
> (`מוכנים לשקט נפשי אמיתי?`) is chrome, ends in a question mark, and appears on every page. A naive
> scan reports it as the answer block and every page looks fine. It is excluded by name.

- Sits **directly under** a question-form heading.
- **40–60 words.** Shorter reads as thin; longer stops being extractable.
- Answers the question **completely in the first sentence.** No "יש כמה גורמים שכדאי להביא בחשבון"
  preamble.
- Self-contained — comprehensible with zero surrounding context, because that is how it will be quoted.
- Contains the concrete number or duration where one exists.
- No pronouns referring outside the block.

**Good:**

> **כמה זמן לוקחת התקנת מערכת מצלמות לבית פרטי?**
> התקנה סטנדרטית לבית פרטי אורכת יום עבודה אחד, כולל סיור, חיווט, התקנת המצלמות וחיבור לאפליקציה.
> בבתים גדולים או כשנדרש חיווט חדש בקירות קיימים העבודה עשויה להתפרס על יומיים.

**Bad:**

> משך ההתקנה משתנה בהתאם לגורמים רבים. צוות מקצועי כמו שלנו יידע להעריך את משך העבודה בביקור באתר.

---

## 6. Claims — what may be stated as fact

**Free to state** (verified in the manifest or code): the phone number, email, opening hours,
**founded 2014**, the six services, the ten cities, the coverage line, and the equipment brands in
`BRANDS` **as brands we install**.

**Gated on [business-facts.md](business-facts.md)** — mark `// TODO(confirm)` and never state as fact
until confirmed:

- Any price or price range beyond the manifest's `₪₪`
- Warranty length, scope or exclusions
- Any rating, review count, customer name or quote
- Licences, insurance, certifications, standards compliance
- "טכנאים מוסמכים" — certified by whom, to what
- Authorization or dealership by any equipment brand
- Any named person, including the owner
- "שירות ארצי" as a coverage claim
- Project counts, or experience beyond what 2014 supports
- Superlatives: "המובילים", "הטובים ביותר", "מספר 1"

**Never permitted:** an invented customer name or quote; a rating without a public source; a
certification the business doesn't hold; a photo, a rendering or a sentence that presents an image as
our work. Renderings are illustrations under the site-wide note (CLAUDE.md §15) and never count toward
the doorway test.

> `data/testimonials.ts` already holds five invented five-star testimonials. Do not extend, deepen or
> rewrite them, and never move them into JSON-LD. See [business-facts.md](business-facts.md) §C.

---

## 7. Hebrew mechanics

- Israeli formats: phone `055-6601006`, `₪` after the number, dates `dd/mm/yyyy`.
- Abbreviations use גרש `׳` and גרשיים `״` — `רח׳`, `ח״פ`, `א׳–ה׳` — not straight ASCII quotes.
- Ranges use an en dash: `08:00–18:00`, `3–5 ימים`.
- The ב prefix attaches to the city with no space: `בתל אביב`, `ברמת גן`.
- Numerals stay LTR inside RTL text; components add `dir="ltr"`. Write the plain number — don't put
  markup in `data/*.ts`.
- No language mixing mid-sentence. Latin brand names get their own clause.
- Copy lives in `data/*.ts`, never in JSX.

---

## 8. Before publishing

- [ ] Meets the §1 word floor with genuinely unique copy.
- [ ] Passes the §2 doorway test.
- [ ] Has every required block from §3.
- [ ] Opens with a §5 answer block.
- [ ] Every claim is either free (§6) or marked `TODO(confirm)` with a row in `business-facts.md`.
- [ ] Title follows [keyword-map.md](keyword-map.md) and **does not append the brand** — the layout
      template already does.
- [ ] Exactly one H1; heading order unbroken.
- [ ] Links out to 2+ internal pages with descriptive Hebrew anchors.
- [ ] No fear-based framing.
