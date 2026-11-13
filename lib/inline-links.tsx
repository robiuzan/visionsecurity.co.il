import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/**
 * In-copy links for data/*.ts prose: `[visible text](/internal/path/)`.
 *
 * Only site-internal paths (a leading "/" and a trailing "/", matching `trailingSlash: true`) become
 * links; anything else is left exactly as written, so a stray bracket can never become an outbound
 * link. This is how a guide links into the commercial pages from inside a sentence
 * (seo-geo-aeo-strategy.md §2 — guide → service, in-copy).
 */
const LINK = /\[([^\]\n]+)\]\((\/[a-z0-9\-/]*\/)\)/g;

/**
 * Markup the pattern did not take — `[x](/pricing)`, `[x](/Guides/)`, an anchor or an outside URL —
 * fails the build instead of shipping raw brackets to a reader. Only `intro`, `paragraphs` and
 * `bullets` of a guide section go through here; the answer, headings and table cells are plain text.
 */
const LEFTOVER = /\[[^\]\n]*\]\([^)\n]*\)/;

export function renderInlineLinks(text: string): ReactNode {
  const rest = text.replace(LINK, "");
  if (LEFTOVER.test(rest)) {
    throw new Error(
      `lib/inline-links.tsx: link markup that is not an internal path with a trailing slash: «${rest.match(LEFTOVER)?.[0] ?? ""}»`,
    );
  }
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const [whole, label, href] = match;
    const at = match.index ?? 0;
    if (label === undefined || href === undefined) continue;
    if (at > last) parts.push(text.slice(last, at));
    parts.push(
      <Link
        key={`${href}-${at}`}
        href={href}
        className="font-semibold text-secondary hover:underline"
      >
        {label}
      </Link>,
    );
    last = at + whole.length;
  }
  if (parts.length === 0) return text;
  if (last < text.length) parts.push(text.slice(last));
  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}
