import * as kit from "@ishub/site-kit/seo";
import { ogImageMeta } from "@ishub/site-kit";

import { manifest, SITE } from "@/lib/site";
import type { Faq, Service } from "@/lib/types";

/**
 * JSON-LD builders. Emit via the <JsonLd> component.
 *
 * Thin wrappers over the shared @ishub/site-kit/seo builders so the whole fleet
 * produces one structured-data graph. This site is English-primary: the LocalBusiness
 * `name` is the English brand ("Vision Security") with the Hebrew name as `alternateName`,
 * and `areaServed` is emitted as an ARRAY of AdministrativeArea nodes.
 */

export function localBusinessJsonLd(): Record<string, unknown> {
  const node = kit.localBusinessJsonLd(manifest, {
    name: SITE.nameEn,
    alternateName: SITE.name,
    areaServed: [...SITE.serviceAreas],
  });
  // The kit sources `description` from manifest shortPitch/tagline, both null in
  // this roster. A description is wording, not NAP, so it lives here. Every fact
  // in it is verified: the service list, the audiences, and foundedYear 2014.
  node.description =
    "וויז'ן סקיוריטי מתכננת ומתקינה מערכות אבטחה — מצלמות, אזעקה, אינטרקום, בקרת כניסה " +
    "ותשתיות מתח נמוך — לבתים, לעסקים ולפרויקטים בבנייה, מאז 2014.";
  // Entity image from the manifest's OG asset (same URL crawlers already see).
  const og = ogImageMeta(manifest.images);
  const ogUrl = og?.[0]?.url;
  if (ogUrl) node.image = ogUrl;
  return node;
}

export function serviceJsonLd(
  service: Service,
  opts?: {
    /** Canonical URL override — e.g. the flagship's Service node on /construction/. */
    url?: string;
  },
): Record<string, unknown> {
  const node = kit.serviceJsonLd(manifest, {
    name: service.title,
    description: service.description,
    slug: service.slug,
    url: opts?.url,
  });
  // Match the business node: areaServed as an ARRAY of AdministrativeArea nodes.
  // The kit's fallback emits ONE node named with the whole comma-joined coverage
  // line, which is not the name of any administrative area (schema-graph.md §5).
  node.areaServed = SITE.serviceAreas.map((name) => ({
    "@type": "AdministrativeArea",
    name,
  }));
  return node;
}

export function faqPageJsonLd(
  faqs: Array<Faq | { question: string; answer: string }>,
): Record<string, unknown> {
  return kit.faqJsonLd(faqs);
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return kit.breadcrumbJsonLd(manifest, items);
}
