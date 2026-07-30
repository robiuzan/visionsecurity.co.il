import * as kit from "@ishub/site-kit/seo";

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
  return kit.localBusinessJsonLd(manifest, {
    name: SITE.nameEn,
    alternateName: SITE.name,
    areaServed: [...SITE.serviceAreas],
  });
}

export function serviceJsonLd(service: Service): Record<string, unknown> {
  return kit.serviceJsonLd(manifest, {
    name: service.title,
    description: service.description,
    slug: service.slug,
  });
}

export function faqPageJsonLd(faqs: Array<Faq | { question: string; answer: string }>): Record<
  string,
  unknown
> {
  return kit.faqJsonLd(faqs);
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return kit.breadcrumbJsonLd(manifest, items);
}
