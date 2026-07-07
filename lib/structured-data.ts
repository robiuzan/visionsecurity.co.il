import { SITE } from "@/lib/site";
import type { Faq, Service } from "@/lib/types";

/**
 * JSON-LD builders. Emit via the <JsonLd> component.
 * Contact data is accurate; address/geo/reviews remain TODO(confirm) until client supplies.
 */

export function localBusinessJsonLd(): Record<string, unknown> {
  const sameAs = [SITE.social.facebook, SITE.social.instagram].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "SecuritySystemInstaller",
    "@id": `${SITE.url}/#business`,
    name: SITE.nameEn,
    alternateName: SITE.name,
    url: SITE.url,
    telephone: SITE.phoneE164,
    email: SITE.email,
    foundingDate: String(SITE.founded),
    priceRange: "₪₪",
    areaServed: SITE.serviceAreas.map((name) => ({ "@type": "AdministrativeArea", name })),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
        opens: "08:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Friday",
        opens: "08:00",
        closes: "13:00",
      },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function serviceJsonLd(service: Service): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description,
    serviceType: service.title,
    provider: { "@id": `${SITE.url}/#business` },
    areaServed: SITE.serviceAreas.map((name) => ({ "@type": "AdministrativeArea", name })),
    url: `${SITE.url}/services/${service.slug}`,
  };
}

export function faqPageJsonLd(faqs: Array<Faq | { question: string; answer: string }>): Record<
  string,
  unknown
> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE.url}${item.path}`,
    })),
  };
}
