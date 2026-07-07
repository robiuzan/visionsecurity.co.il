---
name: new-city
description: Add a local-SEO city / service-area page end-to-end — create the data/cities.ts entry, verify the /service-areas/[city] route + sitemap pick it up, and keep LocalBusiness areaServed in sync. Use whenever adding a target city for local SEO.
---

# new-city — add a service-area page the house way

Adds one city so the `/service-areas` index, the `/service-areas/[city]` detail route, the
sitemap, and structured data stay in sync. Local SEO is a top lever for this business
(brief.md Part H1/H2) — every target city gets its own indexable page.

## Inputs (ask if not given)
- **slug** — English, kebab-case, unique (e.g. `bat-yam`, `givat-shmuel`). Becomes the URL.
- **name** — Hebrew display name (e.g. `בת ים`). A factual place label, not copy.

## Steps
1. **Confirm coverage first.** The city must be inside the confirmed service area
   (brief.md Part A4 / `SITE.serviceAreas`). `serviceAreas` is still `TODO(confirm)` — if
   the client hasn't confirmed, add the city but flag it as provisional; don't imply
   coverage we can't back up.

2. **Add the data entry** in [`data/cities.ts`](../../../data/cities.ts) — push to the
   `cities` array (satisfies the `City` type in `lib/types.ts`):
   ```ts
   { slug: "<slug>", name: "<name>" },
   ```
   Ensure `getCityBySlug` doesn't already resolve the slug.

3. **No new route file needed.** `app/service-areas/[city]/page.tsx` renders every entry
   via `generateStaticParams()` (SSG). Verify the new slug appears — don't add a static route.

4. **Sitemap is automatic.** `app/sitemap.ts` maps over `cities`, so the URL is included.
   Just verify.

5. **Structured data.** The city page should emit `localBusinessJsonLd()` with the city in
   `areaServed`. If the city is within confirmed coverage, also add it to
   `SITE.serviceAreas` in [`lib/site.ts`](../../../lib/site.ts) so the JSON-LD and footer
   pick it up globally.

6. **Copy is COPYWRITER-IL's job.** Local titles ("התקנת מצלמות אבטחה ב<עיר>") and body text
   are added later; at scaffold stage leave a `// TODO: COPYWRITER-IL` — no thin/duplicate
   doorway pages.

## Verify before calling it done
```bash
npm run preflight    # RTL guard
npm run typecheck    # tsc --noEmit
npm run lint
```

## Guardrails
- Don't add cities outside the confirmed service area without flagging it.
- Don't generate near-duplicate copy across city pages — each needs genuinely local value.
- Slugs are English kebab-case; names are Hebrew. Keep the list ordered sensibly (by
  region/priority), not randomly appended.
