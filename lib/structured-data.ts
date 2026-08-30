import * as kit from "@ishub/site-kit/seo";
import { ogImageMeta } from "@ishub/site-kit";

import { manifest, SITE } from "@/lib/site";
import type { Faq, Guide, Service, Solution } from "@/lib/types";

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

/**
 * `Service` node for /solutions/{slug}/ (schema-graph.md §8).
 *
 * A solution is the same trade, scoped to a property type — so it is a `Service`
 * offered by the same provider, not a second business and not a `Product`. Six of
 * these alongside the six `/services/` nodes is not duplication: they are distinct
 * offerings addressed to distinct buyers, all pointing at one `provider` @id.
 *
 * `serviceType` is set to the short `name` ("בית פרטי") rather than the long title,
 * so the type reads as a category while `name` carries the search phrase.
 */
export function solutionJsonLd(solution: Solution): Record<string, unknown> {
  const node = kit.serviceJsonLd(manifest, {
    name: solution.title,
    description: solution.description,
    url: `${SITE.url}/solutions/${solution.slug}/`,
  });
  node.serviceType = solution.name;
  // Same override as serviceJsonLd — the kit's fallback emits one AdministrativeArea
  // named with the whole comma-joined coverage line, which is not an area name.
  node.areaServed = SITE.serviceAreas.map((name) => ({
    "@type": "AdministrativeArea",
    name,
  }));
  return node;
}

/**
 * `CollectionPage` + `ItemList` for a hub route (schema-graph.md §9).
 *
 * Purely structural: it states what a hub lists and in what order. Every item is a
 * page that already exists, so nothing here can assert a fact the site does not
 * already make. Hubs previously carried `BreadcrumbList` alone.
 */
export function collectionPageJsonLd(input: {
  name: string;
  description: string;
  /** Hub path, leading slash, no trailing slash — e.g. "/solutions". */
  path: string;
  items: Array<{ name: string; path: string }>;
}): Record<string, unknown> {
  const url = `${SITE.url}${input.path}/`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": url,
    name: input.name,
    description: input.description,
    url,
    inLanguage: "he",
    // `about` points at the business node emitted from app/layout.tsx on every page,
    // so this reference always resolves. Deliberately no `isPartOf` — there is no
    // WebSite node in this graph, and pointing at an @id nothing defines is worse
    // than omitting the property.
    about: { "@id": `${SITE.url}/#business` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: input.items.length,
      itemListElement: input.items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        url: `${SITE.url}${item.path}/`,
      })),
    },
  };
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

/**
 * Article node for /guides/{slug}/. The shared kit has no Article builder, so
 * this one is hand-written here (schema-graph.md §7).
 *
 * Author and publisher are the BUSINESS ENTITY (by @id) until a named person is
 * confirmed in business-facts.md §B. An invented author is the same class of
 * problem as an invented testimonial — never add one to look more citable.
 */
export function articleJsonLd(guide: Guide): Record<string, unknown> {
  const url = `${SITE.url}/guides/${guide.slug}/`;
  const businessRef = {
    "@type": "Organization",
    "@id": `${SITE.url}/#business`,
    name: SITE.nameEn,
  };
  const og = ogImageMeta(manifest.images);
  const image = og?.[0]?.url;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    inLanguage: "he",
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: businessRef,
    publisher: businessRef,
    ...(image ? { image } : {}),
  };
}
