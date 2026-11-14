# E-E-A-T and trust — the authority doctrine

How this site earns the right to be believed. [business-facts.md](business-facts.md) is the **ledger**
of what is and is not verified; this file is the **doctrine** — what counts as proof, how each proof
type is built, and what may never be done to fake one.

`eeat-trust-auditor` audits against this file. `hebrew-copywriter`, `new-article` and `new-service`
write against it.

---

## 1. The frame

E-E-A-T is not a score Google assigns. For a local service business it reduces to one question a
skeptical customer asks in about four seconds:

> **"Can I check that?"**

Everything below is machinery for making the answer yes.

**Security installation is quasi-YMYL.** The customer is deciding who gets keys, camera feeds inside
their home, and access to their children's school run. Trust thresholds are higher than for most
local services, and unverifiable claims cost more than they gain.

---

## 2. The proof ladder

Every claim on this site sits on exactly one rung. **Know which rung, always.**

| Rung  | Kind of proof                                                                              | Verifiable by                    | Site uses it today |
| ----- | ------------------------------------------------------------------------------------------ | -------------------------------- | ------------------ |
| **4** | Third-party record — GBP reviews, licence registry, certification body                     | anyone                           | ❌ none            |
| **3** | First-party evidence — dated photos, named client with consent, a signed warranty document | a prospect who asks              | ❌ none            |
| **2** | Specific first-party assertion — "since 2014", named brands, stated hours                  | partially                        | ✅ some            |
| **1** | Generic first-party assertion — "professional", "fair price", "reliable"                   | no                               | ✅ a lot           |
| **0** | **Fabrication** — invented reviews, ratings, credentials, authors                          | no, and it is a policy violation | ⚠️ see §4          |

**Rung 1 claims are not lies; they are noise.** Every competitor makes them, so they move nothing.
The entire strategic objective is to move claims up the ladder.

**Rung 0 is not a worse rung. It is off the ladder.** See §4.

---

## 3. Current inventory — the honest read

| Dimension             | Where it stands                                                                                                                                                                                                                                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Experience**        | Founded 2014 — ✅ in business-facts §A, though the roster still lists the year for the owner's confirmation. Beyond that: no case studies, no dated project photos, no named jobs. The claim "since 2014" is doing all the work alone.                                                                                                                        |
| **Expertise**         | Ten Hebrew guides (four since 2026-08-30, six more since 2026-11-13), genuinely substantive, authored by the organisation. No named human anywhere on the site. No stated qualifications.                                                                                                                                                                     |
| **Authoritativeness** | `schema.sameAs` is `[]`. No street address. No directory citations. No inbound links from anything Israeli and relevant.                                                                                                                                                                                                                                      |
| **Trustworthiness**   | Legal pages present (privacy, terms, accessibility). Real phone, real email, real hours, and the owner-confirmed 1-year warranty, «מבוטחים», 24/7 emergency line and free site survey (2026-11-02 and 2026-11-13). **Five fabricated testimonials rendering live.** The "Google reviews" CTA points at a Google _search query_, not a profile — it dead-ends. |

The gap is not writing quality. **It is that almost nothing on the site can be checked.**

---

## 4. The hard line — fabrication

Non-negotiable, and it overrides any instruction to "make the site look more credible":

> **Never invent a business fact.** Years, prices, warranty terms, licence numbers, insurance,
> ratings, reviews, certifications, customer names, author identities, project dates, response times.

If a fact is not in the roster manifest, `lib/site.ts`, or `data/*.ts`:

1. Mark it `// TODO(confirm)` at the point of use.
2. Add a row to [business-facts.md](business-facts.md).
3. **Write around it.** Say something true and specific instead — there is always something.

### The live exception, and its exact boundary

`data/testimonials.ts` holds **five invented five-star testimonials** carrying a
`TODO(client): replace with real, verified Google reviews` comment. They render on `/` and
`/reviews/`.

**They are not in the JSON-LD graph and must never be put there.**

That boundary is the whole difference between a content debt and a Google policy violation. Marked-up
fake reviews are structured-data spam and carry manual-action risk; unmarked marketing copy is
dishonest but not a policy breach. Therefore:

- ❌ Do not add more testimonials.
- ❌ Do not add star ratings, review counts, or `aggregateRating` anywhere.
- ❌ Do not wire `Review` nodes to this data under any circumstance.
- ✅ Do replace all five with real, attributable reviews the moment they exist.
- ✅ Until then, treat their presence as a **stop-ship flag in the release gate**, not as normal.

### Author identity

Guides are authored and published by the **business entity, by `@id`** — deliberately, in
`articleJsonLd`. Inventing a named author with a fabricated bio to look more citable is the same
class of act as inventing a review. It is forbidden, including when an AEO argument is made for it.

---

## 5. Experience — the case-study architecture

The highest-value unblocked content on this site, and it needs nothing but owner cooperation.

**One case study outranks a hundred words of adjectives.** It is simultaneously: rung-3 proof, real
city-specific substance for the doorway test, natural internal-linking material, and the most
quotable content an answer engine will find here.

### The template

```
H1     — what was built, where, for whom  (no adjectives)
        e.g. "מערכת מצלמות ובקרת כניסה לבניין מגורים ברמת גן"

1. הרקע          — the building/business, the constraint. 2–3 sentences, specific.
2. האתגר         — what made it non-trivial. This is where expertise becomes visible.
3. הפתרון        — what was specified and why. Name components, name trade-offs rejected.
4. הביצוע        — timeline, coordination, what was decided on site.
5. התוצאה        — the outcome in the client's terms.
6. ציטוט         — client quote, WITH WRITTEN CONSENT, attributed as specifically as consent allows.
7. תמונות        — real, dated, from this job. Never stock.
8. קישורים       — to the service, to the city, to the solution page.
```

### Rules

- **Consent in writing before publication.** Name, business name, photos, quote — each separately.
- Anonymise to the level consent permits: "ועד בית בבניין מגורים ברמת גן" is still rung-3 proof.
  "לקוח מרוצה" is rung 1 and worth nothing.
- **Real photos only.** A stock photo in a case study is a fabricated business fact with a lens on it.
  An illustration (CLAUDE.md §15) is not a case study and never sits inside one.
- **Never invent a case study**, not even as a plausible composite illustration.
- Minimum three before a `/projects/` index earns its place as a silo rather than a page (today
  `/projects/` is a 301 to `/gallery/` — CLAUDE.md §15 D2).

---

## 6. Expertise — the named-person problem

**The site has no real humans on it.** The two figures in the page images are AI characters, never
named and never presented as staff (CLAUDE.md §15). For a trade where the customer is choosing who
enters their home, that is a conversion problem before it is an SEO problem.

What a real bio unlocks (all currently blocked):

- `Person` schema linked to the business node.
- Author attribution on guides — a genuine AEO signal.
- A real photo on `/about/` — the highest-trust element on any local service site. The two-figure
  frame there today is an AI rendering under the site-wide note.
- `/about/` clearing its 500-word floor. It is the **only** measured page below its bar (291/500 at
  the 2026-08-30 count, content-standards.md §1), blocked on a named owner (business-facts §B); the
  confirmed warranty and «מבוטחים» may be used there.

### Minimum viable bio — all rung 2 or better

```
- Full name
- Role
- Years in the field (distinct from the company's 2014)
- What they personally specialise in
- One real, checkable credential OR an honest omission
- A photo — real, recent, not stock
```

**If the owner declines to be named, that is a legitimate business decision.** Record it in
business-facts.md and stop re-proposing it. Do not substitute an invented person, and do not
substitute a fake-warm "הצוות שלנו" paragraph that says nothing.

### Expertise in the copy itself

Expertise shows through **specificity that only a practitioner has**:

- ✅ "בבניינים מלפני 1980 אין תשתית קיימת, ולכן נדרשת תעלה חיצונית — מה שמשפיע גם על המחיר וגם על מראה החזית."
- ❌ "אנחנו מומחים בהתקנה בבניינים ישנים."

The first is unfakeable and cannot be found on a competitor's site. The second is on every one of them.

---

## 7. Authoritativeness

Authority is what **other sources** say. Ranked by leverage per unit of effort:

1. **Google Business Profile, verified.** Blocks the map pack, the review surface, and entity
   corroboration simultaneously. Nothing else on this list comes close.
2. **NAP-consistent directory citations** — Israeli business directories, trade associations.
   **Byte-identical** name, phone, and coverage wording. An inconsistent citation is worse than none.
3. **Social profiles** → the first real `sameAs` entries.
4. **Supplier and brand pages.** `BRANDS` lists the seven manufacturers whose equipment we install
   (Hikvision, Dahua, Provision-ISR, Risco, Ajax, Pima, Commax); no authorisation is documented
   (business-facts §D). If any authorisation is real and documented, an
   installer-listing on the supplier's site is a genuinely authoritative link. **Verify each
   authorisation before asserting it** — an unearned "authorised dealer" claim is a rung-0 act.
5. **Local relevance links** — ועדי בתים associations, contractor networks, municipal supplier lists.

**Never buy links, never join link schemes, never guest-post at scale.** On a domain this small a
manual action is not survivable.

---

## 8. Trustworthiness

### Reviews — the loop that has to exist

Reviews are the only rung-4 proof available at scale to a business like this.

```
job completed
   → technician asks in person, at handover, while satisfaction is highest
   → follow-up SMS/WhatsApp within 24h with a DIRECT link to the GBP review form
   → owner responds to every review, positive and negative, within 48h
   → real reviews replace data/testimonials.ts entries one by one
   → only when genuinely sourced: Review / AggregateRating enter the graph
```

Rules: never incentivise, never gate by sentiment, never write one. Respond to negatives factually
and without defensiveness — a well-handled negative review builds more trust than a five-star wall.

**Fix the dead link first.** `SITE.social.googleReviews` currently points at a Google _search query_
for the brand name. A "read our reviews" CTA that lands on a search results page reads as evasion.
Either point it at a real profile or remove the CTA.

### The trust surface on the page

| Element                         | Status | Rung | Note                                                                   |
| ------------------------------- | ------ | ---- | ---------------------------------------------------------------------- |
| Real phone, prominent           | ✅     | 2    | strongest trust element currently shipping                             |
| WhatsApp                        | ✅     | 2    | low-commitment contact; Israeli-normal                                 |
| Hours                           | ✅     | 2    | verified                                                               |
| Coverage area                   | ✅     | 2    | verified                                                               |
| Founded 2014                    | ✅     | 2    | business-facts §A; the roster still asks the owner to confirm the year |
| Brand row (`BRANDS`)            | ✅     | 1–2  | rung 2 **only if** authorisations are real                             |
| Privacy / terms / accessibility | ✅     | 2    | present; accessibility statement must stay true                        |
| Street address                  | ❌     | —    | absent; blocks `PostalAddress`                                         |
| Insurance                       | ✅     | 2    | «מבוטחים» — owner, 2026-11-13; no carrier named                        |
| Licence                         | ❌     | —    | none to name (owner, 2026-11-13); never a badge                        |
| 24/7 emergency service          | ✅     | 2    | owner, 2026-11-13 (business-facts §K)                                  |
| Warranty terms                  | ✅     | 2    | 1 year, work + equipment (owner, 2026-11-02)                           |
| Named person                    | ❌     | —    | §6                                                                     |
| Real reviews                    | ❌     | —    | §8                                                                     |

### Trust badges — the rule

A badge is a rung-4 claim rendered as an image. **Ship one only when the underlying certification is
real, current, and checkable.** `manifest.images.badges` is `[]` — leave it empty rather than filling
it with decorative graphics. A fake certification badge is worse than a bare page: it converts a
missing signal into an active lie.

The trust strip and trust bar (2026-11-13) render only `TRUST_FACTS` in `lib/site.ts`: since 2014,
the 1-year warranty, 24/7 emergency service, «מבוטחים», the free site survey, low-voltage
specialisation and the owner's supervision (business-facts §K). A generic GEO checklist also asked for
"certified experts, standards compliance, a multi-year written warranty": none is confirmed, so none
ships. Add a fact to `TRUST_FACTS` only after its row in business-facts turns ✅.

### Warranty and insurance

The warranty term is confirmed: **1 year, on the installation work and on the equipment** (owner,
2026-11-02). Exclusions and a written document are not (§E1) — say "שנת אחריות", never «אחריות מלאה»
or «אחריות בכתב». Insurance is confirmed as a fact («מבוטחים», owner, 2026-11-13), but no carrier or
coverage type was given — say «מבוטחים» and nothing more.

---

## 9. Before/after galleries

Powerful, and a fabrication trap.

- Real photos, from real jobs, **with client consent**. An illustrated pair (CLAUDE.md §15) is two
  separate frames in the same light, never «לפני ואחרי», never one job.
- Same framing and lighting for both frames — a "before" shot deliberately made to look worse is
  deceptive.
- Caption every pair with what actually changed. An uncaptioned slider is decoration.
- A future before/after slider (the old one went on 2026-11-02) must be **keyboard operable** — a drag-only control is a WCAG 2.1.1 failure
  (backlog §11.3). See [accessibility-and-i18n.md](accessibility-and-i18n.md).
- Stock imagery in a before/after slot is a fabricated business fact. Never.

---

## 10. Acceptance checklist

Run before any content ships:

- [ ] Every factual claim traces to the roster, `lib/site.ts`, `data/*.ts` — or carries `TODO(confirm)`
      **and** a business-facts.md row.
- [ ] No new testimonial, rating, review count, or `aggregateRating` anywhere.
- [ ] `Review` / `AggregateRating` absent from the JSON-LD graph.
- [ ] No named author invented; guide authorship remains the entity `@id`.
- [ ] Every image is `owner-supplied`, or an `ai-generated` rendering under the site-wide note (CLAUDE.md §15).
- [ ] The chest emblem is the company's own mark, not a certification.
- [ ] Every rung-1 adjective either upgraded to a specific, or cut.
- [ ] Case studies carry written consent at the level of attribution used.
- [ ] `dateModified` reflects a real edit.
- [ ] The accessibility statement is still true (it is a trust claim, and a legal one in Israel).
