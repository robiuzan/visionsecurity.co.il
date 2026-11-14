---
name: new-section
description: Scaffold a page-section component under components/sections/ in the Vision Security house style — the full-bleed band + Container + Reveal anatomy, the background/padding/heading rhythm, the design tokens, Server-Component-by-default, and the RTL logical-utility rules the pre-flight guard enforces. Use when building a new homepage band, a detail-page block, or refactoring one of the fourteen existing sections. Triggers: "add a section", "סקשן חדש", "new homepage band", "build a component in components/sections", "a block for the construction page", "hero variant".
---

# Scaffold a section component

`components/sections/` holds **fourteen files**. They are not fourteen variations — they are two
shapes repeated, and the whole house style fits on one screen. Read `Hero.tsx`, `TrustBar.tsx` and
`ServicesGrid.tsx` before writing anything; this skill is the compressed version of those three.

## Two shapes, not one

| Shape             | What it is                                                                   | Files                                                                                                                                                | Owns                                                         |
| ----------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| **Band**          | Full-bleed `<section>` dropped straight into a `page.tsx`                    | Hero, TrustBar, ServicesGrid, SolutionsBand, FlagshipSpotlight, HowItWorks, Testimonials, FaqAccordion, ServiceAreas, LeadCaptureSection, PageHeader | its own background, vertical padding, `<Container>`, heading |
| **Sub-component** | Rendered _inside_ a band or a page's own `<section>`, never as a band itself | ServiceCard, Breadcrumbs, ServiceBuyerBlocks                                                                                                         | no background, no padding, no `<Container>`                  |

Eleven of the fourteen import `<Container>`; the three that don't are exactly the sub-components. If
you are reaching for `<Container>` inside a card, you are building the wrong shape. (`FigurePair`
and the other page-image components live in `components/images/`, CLAUDE.md §15.)

## Band anatomy — the five layers

```
<section>            background + py-* + optional id/scroll-mt   ServicesGrid.tsx:14
  <Container>        mx-auto max-w-6xl px-4 sm:px-6 lg:px-8      Container.tsx:6
    <Reveal>         scroll fade-in, honors reduced motion       Reveal.tsx:22
      <h2>           font-heading text-3xl font-bold sm:text-4xl ServicesGrid.tsx:17
      <p>            mt-3 text-slate-600                          ServicesGrid.tsx:18
    <grid/list>      mt-12 grid ... gap-6                         ServicesGrid.tsx:21
```

**Never re-inline `Container`'s classes.** `mx-auto w-full max-w-6xl px-4 …` exists once, at
`components/ui/Container.tsx:6`. A section that hardcodes it drifts the day the gutter changes.

## The rhythm (measured, not invented)

| Band                                                                  | Background                                               | Vertical padding                                             | Heading             |
| --------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------ | ------------------- |
| `Hero.tsx:35,46`                                                      | `bg-gradient-to-b from-primary via-primary to-[#07182b]` | `py-20 sm:py-28`, then `lg:py-32` (`lg:py-20` with a figure) | `h1`                |
| `PageHeader.tsx:37,42`                                                | `bg-gradient-to-b from-primary to-[#07182b]`             | `py-12 sm:py-16`                                             | `h1`                |
| `TrustBar.tsx:27,28`                                                  | `bg-white` + `border-b border-slate-200`                 | `py-8`                                                       | none → `aria-label` |
| `ServicesGrid.tsx:14` / `Testimonials.tsx:10` / `ServiceAreas.tsx:15` | `bg-slate-50`                                            | `py-16 sm:py-20 lg:py-24`                                    | `h2`                |
| `HowItWorks.tsx:7` / `FaqAccordion.tsx:23` / `SolutionsBand.tsx:14`   | `bg-white`                                               | `py-16 sm:py-20 lg:py-24`                                    | `h2`                |
| `FlagshipSpotlight.tsx:17` / `LeadCaptureSection.tsx:12`              | `bg-primary text-white`                                  | `py-16 sm:py-20 lg:py-24`                                    | `h2`                |

`app/page.tsx:53-119` stacks them so no two adjacent bands share a background: gradient (Hero) →
white (TrustBar) → slate-50 (ServicesGrid) → white (SolutionsBand) → primary (FlagshipSpotlight) →
white (HowItWorks) → slate-50 (Testimonials) → white (the FAQ band and its links) → slate-50
(ServiceAreas) → primary (LeadCaptureSection). Two more slots sit in that stack: the team band
(`TeamTeaser`, after SolutionsBand) renders only when its image exists, and it does not today; the
live-kit updates strip after HowItWorks hides itself 45 days after its newest item (hidden since
14/10/2026, CLAUDE.md §14). **Pick your background from the neighbours you will sit between**, then
confirm the alternation still holds after you insert it.

## Template

Copy this, rename, delete what you don't need. It compiles as written and passes `npm run preflight`.

```tsx
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

interface ExampleBandProps {
  /** Hebrew heading. Comes from props or data/*, never hardcoded marketing copy. */
  title?: string;
  subtitle?: string;
  items: ReadonlyArray<{ id: string; title: string; body: string }>;
}

export function ExampleBand({ title = "כותרת הסקשן", subtitle, items }: ExampleBandProps) {
  return (
    <section className="bg-slate-50 py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-3 text-slate-600">{subtitle}</p>}
        </Reveal>

        <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <Reveal as="li" key={item.id} delay={index * 0.05}>
              <article className="flex h-full flex-col rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-heading text-xl font-bold text-primary">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
```

Inside a list, `<Reveal as="li">` renders the list item itself — `HowItWorks.tsx:20-31` and
`app/construction/page.tsx:210` do exactly this. Never put a plain `<Reveal>` between `<ul>`/`<ol>`
and `<li>`: it renders a `<div>` there, and list children must be `<li>`. Both of those lists did
that until 2026-11-14, and axe flagged `list` and `listitem` on `/` and `/construction/`. Wrapping a
plain `<Reveal>` _inside_ an `<li>` is also valid, at the cost of one extra `<div>`.

## `"use client"` — none of the fourteen

No section is a Client Component (the slider went with `/projects/` on 2026-11-02). The page-image
components in `components/images/` are Server Components too. Across `components/` only three files
are: `ui/Reveal.tsx`, `forms/LeadForm.tsx` and `layout/Navbar.tsx`. `live/Live.tsx` is a Server
Component — it names the directive only in a comment (`grep -rl '^"use client"' components`).

Motion is **not** a reason to go client. `components/ui/Reveal.tsx:1` is already `"use client"`, and a
Server Component may import and render it — nine of the fourteen sections do. `Reveal` is an
IntersectionObserver that toggles `data-reveal`, plus a CSS transition in `app/globals.css`, so the
global reduced-motion block (`app/globals.css:97-112`) covers it with no cooperation needed.
framer-motion was removed on 2026-08-30. **Any new motion must honour `prefers-reduced-motion`:** a
CSS transition or animation gets it from the global block; anything driven from JS must check the
media query itself.

Reach for `"use client"` only for `useState`/`useEffect`/refs/DOM handlers. Prefer the zero-JS route
where one exists — `FaqAccordion.tsx:10` builds a full accordion out of native `<details>`.

## Landmarks and headings — what this codebase actually does

`aria-labelledby` is used sparingly — five places in `app/` and `components/`: the `ServiceAreas`
and `SolutionsBand` bands, the hero's service picker (`Hero.tsx:144`), and the city blocks on
`/services/` and on the city pages. Do not add it as ceremony.

- Band **with** a heading → plain `<section>` + one `<h2>`. Heading navigation is the affordance.
- Band **without** a heading → `aria-label`, the way `TrustBar.tsx:27` uses `aria-label="נתוני אמון"`.
- One `<h1>` per page, and it belongs to `Hero` or `PageHeader` — never to a mid-page band.
- Inside a band, headings step `h2 → h3` (`ServicesGrid` h2 → `ServiceCard.tsx:27` h3). Never skip.
- Decorative icons carry `aria-hidden="true"` (`Hero.tsx:57,103,115`); decorative blur blobs get
  `aria-hidden="true" pointer-events-none` (`Hero.tsx:37-44`).

## Tokens, not hex

`app/globals.css:8-17` defines the whole palette in a Tailwind v4 `@theme` block — there is no
`tailwind.config.ts`.

| Token          | Value           | Safe on                                                          |
| -------------- | --------------- | ---------------------------------------------------------------- |
| `primary`      | `#0a2540` navy  | any light background; use as a band background with `text-white` |
| `secondary`    | `#1d75bd` blue  | white / slate-50 — icons, links, rings                           |
| `accent`       | `#06b6d4` cyan  | **dark backgrounds only**                                        |
| `accent-alt`   | `#f59e0b` amber | high-contrast CTA fallback                                       |
| `rounded-card` | `1rem`          | the standard card radius                                         |

`components/ui/Button.tsx:16-17` records why: the `accent` button is navy-on-cyan (~6.4:1) because
white-on-cyan fails AA. Follow the same logic for text — `text-accent` in this repo only ever appears
on `bg-primary` or a gradient.

Body copy is `text-slate-600`/`text-slate-700` on light (≈7.6:1) and `text-slate-300` on `bg-primary`
(≈10.5:1). **`text-slate-400` on white is ≈2.6:1 and fails AA.** The TrustBar's brand label and
brand names used it until 2026-11-14 (now `text-slate-500`, ≈4.8:1); today slate-400 appears only on
`bg-primary` (the footer and `LeadCaptureSection`), where it passes. Do not bring it back onto a
light surface.

The only sanctioned raw hex is the gradient tail `to-[#07182b]` (`Hero.tsx:35`, `PageHeader.tsx:37`).
Everything else goes through a token.

## RTL — the guard and its blind spots

`scripts/preflight-rtl-check.mjs:17-23` walks `app/`, `components/`, `content/` and exits 1 on:

| Banned                    | Use instead               |
| ------------------------- | ------------------------- |
| `pl-` `pr-` `ml-` `mr-`   | `ps-` `pe-` `ms-` `me-`   |
| `left-` `right-`          | `start-` `end-`           |
| `text-left` `text-right`  | `text-start` `text-end`   |
| `rounded-l-` `rounded-r-` | `rounded-s-` `rounded-e-` |
| `border-l-` `border-r-`   | `border-s-` `border-e-`   |

Symmetric utilities (`mx-`, `px-`, `gap-`, `space-x-*` with `space-x-reverse`) are fine. Absolute
positioning uses the logical pair — `absolute start-8 top-10` (`Hero.tsx:39`), `absolute end-4 top-4`
(`ServiceCard.tsx:17`).

Three things the guard cannot catch, so you must:

1. **`lib/` is not scanned** (`SCAN_DIRS` is `["app","components","content"]`). A class string built in
   a helper escapes the check.
2. **Transforms have no logical form.** `group-hover:-translate-x-1` at `ServiceCard.tsx:33` is
   deliberate — in RTL, negative X _is_ forward — but the guard would pass a wrong one just as happily.
   Reason about direction by hand for `translate-x`, `rotate`, and gradient angles.
3. Lucide's `ArrowLeft` / `ChevronLeft` names pass the regex (it requires a lowercase name plus `-`).
   In RTL these arrows point _forward_; that is the house convention (`ServiceCard.tsx:32`,
   `Breadcrumbs.tsx:26`). Don't "fix" them to `ArrowRight`.

The guard fires from three places: `npm run preflight`, the `PostToolUse` hook in
`.claude/settings.json`, and `.githooks/pre-commit` (enabled via `git config core.hooksPath .githooks`).
It reports one hit per rule per line, so re-run after each fix rather than trusting a single pass.

## Content and props

No marketing copy inside the component. Text arrives as props with defaults (`ServicesGrid.tsx:6-12`)
or from `data/*` (`HowItWorks.tsx:1` reads `data/process.ts`; `Testimonials.tsx:2` reads
`data/testimonials.ts`). Brand facts come from `lib/site.ts` — `SITE.phone`, `TEL_HREF`, `BRANDS`,
`whatsappUrl()`, and the confirmed facts `TRUST_FACTS` / `trustFactText()`, `EMERGENCY_LINE`,
`IN_CORE_AREAS` — never a literal phone number or a retyped fact (`TrustBar.tsx:30-40` renders
`TRUST_FACTS` and types none of it). Wrap Latin-script strings in `dir="ltr"` (`Hero.tsx:104` for the
phone, `TrustBar.tsx:53` for brand names).

Type every prop; `tsconfig` runs `strict` + `noUncheckedIndexedAccess`, and `any` is banned.

## Wire it in

1. Create `components/sections/<Name>.tsx` with a **named** export (`export function <Name>`) — every
   section in the repo is a named export, and `app/page.tsx:10-19` imports them that way.
2. Import it into the page and place it so the background alternation survives.
3. If it is a scroll target, give it an `id` plus `scroll-mt-24` — `LeadCaptureSection.tsx:12` is the
   reference, and it is what `href="#lead-form"` (`Hero.tsx:119`) lands on.
4. CTA anchors carry `data-cta="<surface>-<action>"` for GTM (`Hero.tsx:98`, `Footer.tsx:57`). A call
   or WhatsApp anchor's label must end in `-call` or `-whatsapp` — the container counts a contact
   click only on that suffix (`hero-emergency-call`, not `hero-emergency`;
   `docs/data-tracking-infrastructure.md` §2).
5. If the band adds links to content pages, the link-graph gate in `postbuild` checks them: write
   them root-relative with a trailing slash, to canonical pages only (`serviceHref()` for a
   service).

## Verify

```bash
npm run preflight    # RTL guard
npm run typecheck
npm run lint
npm run format:check
npm run build
```

## Checklist

- [ ] Right shape — band owns background/padding/`<Container>`; sub-component owns none of them.
- [ ] `<Container>` imported, never re-inlined.
- [ ] Background alternates against both neighbours in the page it joins.
- [ ] Padding matches the `py-16 sm:py-20 lg:py-24` rhythm (or a documented exception).
- [ ] One `h2`; `h3` for items; no second `h1`.
- [ ] `aria-label` **only** if the band has no heading; no gratuitous `aria-labelledby`.
- [ ] Server Component unless it genuinely needs state — motion goes through `<Reveal>`.
- [ ] Tokens only; no `text-accent` on white; no `text-slate-400` for real text.
- [ ] Copy from props/`data/*`; facts from `lib/site.ts`; Latin runs wrapped in `dir="ltr"`.
- [ ] Decorative icons `aria-hidden="true"`.
- [ ] Full gate green.

## Gotchas

- Wrapping `<li>` in a plain `<Reveal>` inside a `<ul>`/`<ol>` produces invalid HTML — use
  `<Reveal as="li">`, or put `<Reveal>` inside the `<li>` (`HowItWorks.tsx:20-31` shows the fix).
- `rounded-card` is the only custom radius name (`globals.css:16`); `rounded-lg/xl/2xl/full` are v4
  defaults. There is no `tailwind.config.ts` to add more to — extend `@theme` in `globals.css`.
- Icon keys used by services and solutions resolve through `components/ui/ServiceIcon.tsx`; a new
  key must be registered there. Nothing surfaces a missing one — `iconMap[name] ?? Shield` compiles
  and silently renders the fallback shield (see `/new-service`).
- One section, one responsibility. Fourteen focused files is the current state and it is worth
  keeping — split before you build a fifteenth mega-band.
