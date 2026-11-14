import * as kit from "@ishub/site-kit/seo";
import { ogImageMeta } from "@ishub/site-kit";

import { EMERGENCY_LINE, manifest, SITE, trustFactText } from "@/lib/site";
import type { Faq, Guide, Service, Solution } from "@/lib/types";

/**
 * JSON-LD builders. Emit via the <JsonLd> component.
 *
 * Thin wrappers over the shared @ishub/site-kit/seo builders so the whole fleet produces one
 * structured-data graph. The site is Hebrew (`<html lang="he">`). On the business node `name` is
 * the English brand ("Vision Security") and `alternateName` the Hebrew one (וויז'ן סקיוריטי), so
 * both spellings match the same entity.
 *
 * - Business type: the kit takes `@type` on #business and on every `Service.provider` from the
 *   manifest's `schema.type`, a schema.org LocalBusiness subtype (HomeAndConstructionBusiness).
 *   Change it in the roster and sync, never here and never in site.config.json.
 * - areaServed: one list for the business node and every Service node (areaServedJsonLd below):
 *   the three core regions as AdministrativeArea nodes, plus Country ישראל for the nationwide
 *   service by arrangement. «בתיאום» is in the business description.
 * - contactPoint: the 24/7 emergency line (business-facts §K) on the main number. It has no
 *   response time, because none is confirmed.
 * - logo: the owner's on-light lockup (assets/brand/README.md) as a plain URL string. It is the
 *   owner's artwork, not a §15 rendering: never under /images/, never an ImageObject.
 */

/** Served from public/brand/; the kit makes it absolute. */
const LOGO_PATH = "/brand/logo-on-light.png";

/**
 * areaServed for the business node and every Service node, so the two never disagree. The core
 * regions are places. ישראל stands for «שירות ארצי בתיאום» (business-facts §F, §K): the country the
 * service reaches by arrangement. Country is a schema.org subtype of AdministrativeArea. The
 * nationwide line is never an area name: it ends with a way of working, not a place.
 */
function areaServedJsonLd(): Array<Record<string, string>> {
  return [
    ...SITE.coreAreas.map((name) => ({ "@type": "AdministrativeArea", name })),
    { "@type": "Country", name: "ישראל" },
  ];
}

export function localBusinessJsonLd(): Record<string, unknown> {
  const node = kit.localBusinessJsonLd(manifest, {
    name: SITE.nameEn,
    alternateName: SITE.name,
    logo: LOGO_PATH,
  });
  // Replaces the kit's fallback, one AdministrativeArea named with the whole coverage line.
  node.areaServed = areaServedJsonLd();
  // The kit sources `description` from manifest shortPitch/tagline, both null in this roster. A
  // description is wording, not NAP, so it lives here, built from lib/site.ts. Every fact in it is
  // ✅: the service list and audiences, founded (§A), coverage (§F, §K), the emergency line and
  // the free survey (§K), the warranty (§D). The warranty goes before the survey: after the
  // survey's «ללא עלות», «ואחריות שנה» reads as one more thing the customer goes without.
  node.description =
    `${SITE.name} מתכננת ומתקינה מערכות אבטחה — מצלמות, אזעקה, אינטרקום, בקרת כניסה ותשתיות ` +
    `מתח נמוך — לבתים, לעסקים ולפרויקטים בבנייה, מאז ${SITE.founded}. ` +
    `אזורי שירות: ${SITE.coverageLine}. ` +
    `${EMERGENCY_LINE}, ${trustFactText("warranty")} ו${trustFactText("survey")}.`;
  // The 24/7 emergency line (§K). openingHoursSpecification keeps the office hours (§A); this says
  // the same number answers emergencies at any hour. 00:00–23:59 is Google's all-day convention.
  // No areaServed and no response time here: neither is confirmed.
  node.contactPoint = {
    "@type": "ContactPoint",
    name: EMERGENCY_LINE,
    contactType: "emergency",
    telephone: SITE.phoneE164,
    hoursAvailable: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "00:00",
      closes: "23:59",
    },
    availableLanguage: SITE.languageCode,
  };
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
  // The same areaServed as the business node. The kit's fallback emits ONE node named with the
  // whole comma-joined coverage line, which is not the name of any area (schema-graph.md §5).
  node.areaServed = areaServedJsonLd();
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
  // Same override as serviceJsonLd: the business node's areaServed, not the kit's fallback.
  node.areaServed = areaServedJsonLd();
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
  // trailingSlash: true — name the canonical URL, never the 308 hop. Callers pass "/services";
  // the kit only prefixes the origin, so the slash is added here (never in the vendored kit).
  return kit.breadcrumbJsonLd(
    manifest,
    items.map((item) => ({
      ...item,
      path: item.path.endsWith("/") ? item.path : `${item.path}/`,
    })),
  );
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
