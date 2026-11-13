import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, MapPin, Phone, Users } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { getRelatedServices, getServiceBySlug, services } from "@/data/services";
import { cities } from "@/data/cities";
import { CORE_AREAS_LINE, SITE, TEL_HREF } from "@/lib/site";
import { breadcrumbJsonLd, faqPageJsonLd, serviceJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { JsonLd } from "@/components/ui/JsonLd";
import { TrustStrip } from "@/components/ui/TrustStrip";
import { PageHeader } from "@/components/sections/PageHeader";
import {
  AtAGlance,
  CostAndChecklist,
  RelatedReading,
} from "@/components/sections/ServiceBuyerBlocks";
import { Figure } from "@/components/images/Figure";
import { imageFor, leadSlotOf } from "@/lib/images";
import { FigurePair } from "@/components/images/FigurePair";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

interface ServiceDetailProps {
  params: { slug: string };
}

export function generateStaticParams(): Array<{ slug: string }> {
  return services.map((service) => ({ slug: service.slug }));
}

export function generateMetadata({ params }: ServiceDetailProps): Metadata {
  const service = getServiceBySlug(params.slug);
  if (!service) {
    return buildMetadata({ title: "שירות לא נמצא", noindex: true });
  }
  return buildMetadata({
    title: service.title,
    description: service.metaDescription,
    // The flagship term has ONE canonical owner: /construction/ (the B2B landing
    // page, linked from the nav). This page stays browsable inside the services
    // silo but tells search engines the construction page is the primary —
    // see docs/keyword-map.md §7.
    path: service.flagship ? "/construction" : `/services/${service.slug}`,
  });
}

export default function ServiceDetailPage({ params }: ServiceDetailProps) {
  const service = getServiceBySlug(params.slug);
  if (!service) {
    notFound();
  }

  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "שירותים", path: "/services" },
    { name: service.title, path: `/services/${service.slug}` },
  ];

  const otherServices = getRelatedServices(service.slug);

  // Page images (CLAUDE.md §15). Intercom and infrastructure show detail + work as one pair.
  const route = `/services/${service.slug}/`;
  const paired = service.slug === "intercom" || service.slug === "infrastructure";
  const main = imageFor(route, "main");
  const detail = imageFor(route, "detail");
  const work = imageFor(route, "work");
  const lead = leadSlotOf(route, ["main", "detail", "work"]);

  return (
    <>
      <PageHeader
        title={service.title}
        subtitle={service.tagline}
        breadcrumbs={breadcrumbs}
        media={main && <Figure image={main} priority={lead === "main"} tone="dark" />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink
            href={TEL_HREF}
            data-cta={`service-${service.slug}-call`}
            variant="accent"
            size="lg"
          >
            <Phone className="h-5 w-5" aria-hidden="true" />
            חייגו עכשיו: <span dir="ltr">{SITE.phone}</span>
          </ButtonLink>
          <ButtonLink href="#lead-form" variant="light" size="lg">
            לקבלת הצעת מחיר
          </ButtonLink>
        </div>
        {/* No owner line here: three of these headers show a person beside the H1 (§15 D19) */}
        <TrustStrip excludeOwner className="mt-6" />
      </PageHeader>

      <section className="bg-slate-50 py-16 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-3">
            {/* Main */}
            <div className="lg:col-span-2">
              {/* Answer block (content-standards.md §5) — the unit a snippet or an AI assistant lifts */}
              <h2 className="font-heading text-2xl font-bold text-primary">
                {service.answerQuestion}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-700">{service.answer}</p>

              {/* «בקצרה» — scope, price basis, warranty, area — beside the answer block rather
                  than inside it, so the block keeps its 40–60 words (content-standards.md §5) */}
              <AtAGlance service={service} className="mt-6" />

              <span className="mt-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-accent">
                <ServiceIcon name={service.icon} className="h-8 w-8" />
              </span>
              <p className="mt-6 text-lg leading-relaxed text-slate-700">{service.description}</p>

              <h2 className="mt-10 font-heading text-2xl font-bold text-primary">מה כולל השירות</h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {service.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-3 rounded-card bg-white p-4 ring-1 ring-slate-200"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    <span className="text-sm text-slate-700">{highlight}</span>
                  </li>
                ))}
              </ul>

              {!paired && detail && (
                <Figure image={detail} priority={lead === "detail"} className="mt-8" />
              )}

              <h2 className="mt-12 font-heading text-2xl font-bold text-primary">
                איך זה עובד בפועל
              </h2>
              <p className="mt-4 leading-relaxed text-slate-700">{service.scope}</p>
              {!paired && work && (
                <Figure image={work} priority={lead === "work"} className="mt-8" />
              )}

              <h2 className="mt-12 font-heading text-2xl font-bold text-primary">
                מתי זה נכון לכם
              </h2>
              <ul className="mt-5 flex flex-col gap-3">
                {service.whenYouNeedIt.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-700">
                    <CheckCircle2
                      className="mt-1 h-5 w-5 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {paired && (
                <FigurePair
                  first={detail}
                  second={work}
                  priority={lead === "detail" ? "first" : lead === "work" ? "second" : undefined}
                  className="mt-8"
                />
              )}

              {service.process && service.process.length > 0 && (
                <>
                  <h2 className="mt-12 font-heading text-2xl font-bold text-primary">
                    איך אנחנו עובדים
                  </h2>
                  <ol className="mt-5 flex flex-col gap-4">
                    {service.process.map((step, index) => (
                      <li key={step} className="flex items-start gap-4">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary/10 font-heading text-sm font-bold text-secondary">
                          {index + 1}
                        </span>
                        <span className="pt-1 text-slate-700">{step}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}

              {/* Cost model, never a price (business-facts §E1), and the buyer's checklist */}
              <CostAndChecklist service={service} className="mt-12" />
            </div>

            {/* Aside */}
            <aside className="lg:col-span-1">
              <div className="sticky top-24 flex flex-col gap-6">
                <div className="rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-center gap-2 text-primary">
                    <Users className="h-5 w-5 text-secondary" aria-hidden="true" />
                    <h3 className="font-heading text-lg font-bold">למי זה מתאים</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{service.audience}</p>
                </div>

                <div className="rounded-card bg-primary p-6 text-white">
                  <h3 className="font-heading text-lg font-bold">רוצים הצעת מחיר?</h3>
                  <p className="mt-2 text-sm text-slate-300">
                    נשמח לאפיין את הצורך ולבנות לכם פתרון מותאם.
                  </p>
                  <div className="mt-5 flex flex-col gap-3">
                    <ButtonLink
                      href={TEL_HREF}
                      data-cta={`service-${service.slug}-sidebar-call`}
                      variant="accent"
                      size="md"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span dir="ltr">{SITE.phone}</span>
                    </ButtonLink>
                    <ButtonLink href="#lead-form" variant="light" size="md">
                      השאירו פרטים
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Other services — relevance-curated, see RELATED_SERVICES in data/services.ts */}
          <div className="mt-16 border-t border-slate-200 pt-8">
            <h2 className="font-heading text-xl font-bold text-primary">שירותים נוספים</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {otherServices.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/services/${item.slug}/`}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                  >
                    {item.title}
                    <ArrowLeft className="h-4 w-4 text-secondary" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Topical bridge back up-funnel: the guides and property types this service serves */}
          <RelatedReading service={service} className="mt-10 border-t border-slate-200 pt-8" />

          {/* Cities we serve — chrome edge into the service-area cluster */}
          <div className="mt-10 border-t border-slate-200 pt-8">
            <h2 className="font-heading text-xl font-bold text-primary">איפה אנחנו מתקינים</h2>
            <p className="mt-2 text-sm text-slate-600">
              {/* the confirmed areas only, as in the «בקצרה» box — «שירות ארצי בתיאום» is 🔶 (§F) */}
              {CORE_AREAS_LINE} — ובין השאר בערים הבאות:
            </p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {cities.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/service-areas/${city.slug}/`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                  >
                    <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {service.faqs.length > 0 && (
        <FaqAccordion items={service.faqs} title="שאלות נפוצות על השירות" />
      )}

      <LeadCaptureSection />

      {/* The flagship page canonicalises to /construction/, which already emits the
          Service + FAQPage nodes for this data — emitting them here too would put the
          same FAQ set on two URLs (docs/schema-graph.md §4). Breadcrumbs stay. */}
      {!service.flagship && <JsonLd data={serviceJsonLd(service)} />}
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      {!service.flagship && service.faqs.length > 0 && (
        <JsonLd data={faqPageJsonLd(service.faqs)} />
      )}
    </>
  );
}
