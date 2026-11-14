import logoOnDarkFile from "@/assets/brand/logo-on-dark.png";
import { SITE } from "@/lib/site";

/**
 * The brand logo — the owner's artwork (three PNGs received 2026-11-03, kept as received in
 * assets/brand/originals/; see assets/brand/README.md for how each shipped file was derived).
 *
 *   - `onDark`: the lockup with the name in white, for the navy header and footer — the only
 *     backgrounds the logo sits on today. Transparent margin trimmed, 656×144 = 3× the phone
 *     header box (218×48), 256-colour PNG, ≈ 24 KB. The footer (≤ 256 px wide, lazy) uses it too.
 *
 * The on-light lockup (navy name) is kept in originals/ for a future light background. No component
 * renders it; since 2026-11-14 a web-size copy ships at public/brand/logo-on-light.png as the
 * JSON-LD business `logo` (lib/structured-data.ts, assets/brand/README.md), not imported here.
 *
 * A static import, on purpose: Next copies the file to /_next/static/media/<name>.<hash>.png — a
 * content-hashed URL that public/_headers already marks immutable — and reads its true pixel size
 * at build, so the width/height the <img> reserves can never drift from the file.
 *
 * Not a content image (CLAUDE.md §15): the logo is the business's own artwork, not a rendering —
 * no manifest entry, no Figure, no note, and it lives outside /images/, so the images gate leaves
 * it alone. It still renders through the kit's SiteImage, the one <img> the fleet writes.
 *
 * The favicon set — app/favicon.ico, app/icon.png, app/apple-icon.png and public/icons/* for the
 * web-app manifest — is the shield mark alone, from the same delivery.
 */
export const logo = { onDark: logoOnDarkFile } as const;

/** The words in the logo itself: the name over the line «התקנת מצלמות אבטחה, מערכות אזעקה ותקשורת». */
export const logoAlt = `${SITE.name} — התקנת מצלמות אבטחה, מערכות אזעקה ותקשורת`;
