import type { Metadata } from "next";
import { ogImageMeta } from "@ishub/site-kit";
import { SITE, manifest } from "@/lib/site";

interface BuildMetadataInput {
  title?: string;
  description?: string;
  /** Path relative to the site root, e.g. "/services/security-cameras". */
  path?: string;
  noindex?: boolean;
}

/**
 * Per-page metadata helper. Wraps canonical + Open Graph with he-IL defaults.
 * Page content/copy (titles, descriptions) is provided later by COPYWRITER-IL.
 */
export function buildMetadata({
  title,
  description,
  path = "",
  noindex = false,
}: BuildMetadataInput): Metadata {
  const canonical = `${SITE.url}${path}`;
  return {
    title,
    description,
    alternates: { canonical },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: title ?? SITE.name,
      description,
      url: canonical,
      siteName: SITE.name,
      locale: "he_IL",
      type: "website",
      // the brand share card, never a rendering (CLAUDE.md §15)
      images: ogImageMeta(manifest.images),
    },
  };
}
