# assets/brand — the logo and the favicon set

The owner's logo, received 2026-11-03 as three transparent PNGs, kept **as received** in
`originals/`. Nothing in `assets/` is served. The shipped files were derived from them with sharp:
cropped and resized, nothing redrawn.

| Original (`originals/`) | What it is                                              | Size     |
| ----------------------- | ------------------------------------------------------- | -------- |
| `logo-on-dark.png`      | the lockup with the name in white, for navy backgrounds | 1791×430 |
| `logo-on-light.png`     | the same lockup with the name in navy, for light ground | 3625×825 |
| `logo-icon.png`         | the shield-and-eye mark alone                           | 100×100  |

| Shipped file                         | From                                                   | Notes                                                                                                                                             |
| ------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `assets/brand/logo-on-dark.png`      | `logo-on-dark.png`, alpha box `24,24 → 1771,407`       | 656×144 (3× the phone header's 218×48 box), 256-colour PNG, ≈ 24 KB. Static import in `lib/brand.ts` → `/_next/static/media/`. Header and footer. |
| `app/favicon.ico`                    | `logo-icon.png`, alpha box `6,3 → 92,97`               | 48 / 32 / 16 px PNG frames, 48 first (Next writes the first frame's size into the `<link>`).                                                      |
| `app/icon.png`                       | the mark in `logo-on-light.png`, box `39,30 → 748,802` | 192×192 transparent — a multiple of 48, as Google's favicon rule asks.                                                                            |
| `app/apple-icon.png`                 | the mark in `logo-on-dark.png`, box `25,24 → 358,407`  | 180×180 on navy `#0A2540` (iOS paints transparency black), mark at 78 %.                                                                          |
| `public/icons/icon-192.png`, `-512`  | the mark in `logo-on-light.png`                        | Web-app manifest, `purpose: any`, transparent, mark at 92 %.                                                                                      |
| `public/icons/icon-maskable-512.png` | the mark in `logo-on-dark.png`                         | Web-app manifest, `purpose: maskable`, navy, mark at 58 % (inside the 80 % safe circle).                                                          |
| `public/brand/logo-on-light.png`     | `logo-on-light.png`, alpha box `39,30 → 3573,802`      | 600×131 (Google: ≥ 112 px a side), transparent, 256-colour PNG, ≈ 23 KB. The JSON-LD business node's `logo`, at `/brand/logo-on-light.png`.       |

The large icons come from the full lockups because `logo-icon.png` is only 100 px; blowing it up
to 180–512 px would blur it.

- **Not a page image.** The logo is the business's own artwork, not a rendering: it has no entry
  in `content/images/manifest.json`, never goes under `public/images/`, and the images gate does
  not count it (CLAUDE.md §15).
- **The tagline stays (owner, 2026-11-03, in chat).** In the header the line
  «התקנת מצלמות אבטחה, מערכות אזעקה ותקשורת» renders ≈ 5 px tall. The owner was asked and chose
  to keep the full lockup. Do not crop it out of the header logo (D9's tagline-free plates are for
  the image logos only).
- **A new logo is a new file.** Replace the original, re-derive every row above, and check the
  header still fits at 1024 px with a real scrollbar (the desktop row is logo + nav + call button).
- **`logo-on-light.png` is the JSON-LD logo (2026-11-14).** It is the variant made for a white
  background, and Google shows a logo on white. No page renders it. Its web-size copy,
  `public/brand/logo-on-light.png`, was derived with sharp like the rows above: crop to the alpha
  box (every pixel with alpha > 0), resize to 600 px wide, 256-colour palette PNG (sharp
  `palette: true, colours: 256, effort: 10`). It is checked on pure white. The business node
  (`lib/structured-data.ts`) names it as a plain URL string, never an `ImageObject`, and never
  from `/images/`. The images gate fails both, because either one is how a rendering would get
  into the graph (CLAUDE.md §15 D15).
