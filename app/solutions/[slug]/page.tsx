import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, CheckCircle2, MapPin, Phone } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { getSolutionBySlug, solutions } from "@/data/solutions";
import { getServiceBySlug } from "@/data/services";
import { getCityBySlug } from "@/data/cities";
import { getGuideBySlug } from "@/data/guides";
import { SITE, TEL_HREF } from "@/lib/site";
import { breadcrumbJsonLd, faqPageJsonLd, solutionJsonLd } from "@/lib/structured-data";
import type { City, Guide, Service } from "@/lib/types";
import { serviceHref } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { TrustStrip } from "@/components/ui/TrustStrip";
import { PageHeader } from "@/components/sections/PageHeader";
import { Figure } from "@/components/images/Figure";
import { imageFor, leadSlotOf } from "@/lib/images";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

interface SolutionPageProps {
  params: { slug: string };
}

export function generateStaticParams(): Array<{ slug: string }> {
  return solutions.map((solution) => ({ slug: solution.slug }));
}

export function generateMetadata({ params }: SolutionPageProps): Metadata {
  const solution = getSolutionBySlug(params.slug);
  if (!solution) {
    return buildMetadata({ title: "פתרון לא נמצא", noindex: true });
  }
  return buildMetadata({
    title: solution.title,
    description: solution.description,
    path: `/solutions/${solution.slug}`,
  });
}

export default function SolutionPage({ params }: SolutionPageProps) {
  const solution = getSolutionBySlug(params.slug);
  if (!solution) {
    notFound();
  }

  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "פתרונות לפי סוג נכס", path: "/solutions" },
    { name: solution.name, path: `/solutions/${solution.slug}` },
  ];

  const relatedServices = solution.services
    .map((slug) => getServiceBySlug(slug))
    .filter((s): s is Service => s !== undefined);
  const relatedGuides = solution.guides
    .map((slug) => getGuideBySlug(slug))
    .filter((guide): guide is Guide => guide !== undefined);
  const relatedCities = solution.cities
    .map((slug) => getCityBySlug(slug))
    .filter((c): c is City => c !== undefined);
  // Every variant links all its siblings, so no solution page depends on the hub alone
  const otherSolutions = solutions.filter((other) => other.slug !== solution.slug);

  // Page images (CLAUDE.md §15)
  const route = `/solutions/${solution.slug}/`;
  const main = imageFor(route, "main");
  const detail = imageFor(route, "detail");
  const lead = leadSlotOf(route, ["main", "detail"]);

  return (
    <>
      <PageHeader
        title={solution.title}
        subtitle={solution.description}
        breadcrumbs={breadcrumbs}
        media={main && <Figure image={main} priority={lead === "main"} tone="dark" />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink
            href={TEL_HREF}
            data-cta={`solution-${solution.slug}-call`}
            variant="accent"
            size="lg"
          >
            <Phone className="h-5 w-5" aria-hidden="true" />
            חייגו עכשיו: <span dir="ltr">{SITE.phone}</span>
          </ButtonLink>
          <ButtonLink href="#lead-form" variant="light" size="lg">
            לתיאום אפיון בנכס
          </ButtonLink>
        </div>
        {/* No owner line here: /solutions/private-home/ shows a person further down (§15 D19) */}
        <TrustStrip excludeOwner className="mt-6" />
      </PageHeader>

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {/* Answer block (content-standards.md §5) */}
              <h2 className="font-heading text-2xl font-bold text-primary">
                {solution.answerQuestion}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-700">{solution.answer}</p>

              <h2 className="mt-12 font-heading text-2xl font-bold text-primary">
                מה עומד על הפרק
              </h2>
              <p className="mt-4 leading-relaxed text-slate-700">{solution.situation}</p>
              {detail && <Figure image={detail} priority={lead === "detail"} className="mt-8" />}

              <h2 className="mt-12 font-heading text-2xl font-bold text-primary">
                מה כולל פתרון טיפוסי
              </h2>
              <ul className="mt-5 flex flex-col gap-3">
                {solution.typicalSetup.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-700">
                    <CheckCircle2
                      className="mt-1 h-5 w-5 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <h2 className="mt-12 font-heading text-2xl font-bold text-primary">על מה שמים לב</h2>
              <p className="mt-4 leading-relaxed text-slate-700">{solution.considerations}</p>
            </div>

            <aside className="lg:col-span-1">
              <div className="sticky top-24 flex flex-col gap-6">
                <div className="rounded-card bg-slate-50 p-6 ring-1 ring-slate-200">
                  <h3 className="font-heading text-lg font-bold text-primary">
                    השירותים שמרכיבים את הפתרון
                  </h3>
                  <ul className="mt-4 flex flex-col gap-2">
                    {relatedServices.map((service) => (
                      <li key={service.slug}>
                        <Link
                          href={serviceHref(service)}
                          className="flex items-center gap-3 rounded-lg bg-white px-3 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                        >
                          <ServiceIcon name={service.icon} className="h-4 w-4 text-secondary" />
                          {service.title}
                          <ArrowLeft
                            className="ms-auto h-4 w-4 text-secondary"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-card bg-primary p-6 text-white">
                  <h3 className="font-heading text-lg font-bold">מתחילים מאפיון בנכס</h3>
                  <p className="mt-2 text-sm text-slate-300">
                    סיור קצר, הצעה מסודרת לפי נקודות, ומועד התקנה מתואם.
                  </p>
                  <div className="mt-5 flex flex-col gap-3">
                    <ButtonLink
                      href={TEL_HREF}
                      data-cta={`solution-${solution.slug}-sidebar-call`}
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

          {/* Up-funnel bridge: the guides this buyer reads before deciding */}
          {relatedGuides.length > 0 && (
            <div className="mt-16 border-t border-slate-200 pt-8">
              <h2 className="font-heading text-xl font-bold text-primary">מדריכים שיעזרו להחליט</h2>
              <ul className="mt-4 flex flex-col gap-3">
                {relatedGuides.map((guide) => (
                  <li key={guide.slug}>
                    <Link
                      href={`/guides/${guide.slug}/`}
                      className="inline-flex min-h-11 items-center gap-2 font-medium text-secondary hover:underline"
                    >
                      <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {guide.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {relatedCities.length > 0 && (
            <div className="mt-10 border-t border-slate-200 pt-8">
              <h2 className="font-heading text-xl font-bold text-primary">
                {solution.name} — ערים שבהן זה נפוץ במיוחד
              </h2>
              <ul className="mt-4 flex flex-wrap gap-3">
                {relatedCities.map((city) => (
                  <li key={city.slug}>
                    <Link
                      href={`/service-areas/${city.slug}/`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-slate-50 px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                    >
                      <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                      מצלמות אבטחה ב{city.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {otherSolutions.length > 0 && (
            <div className="mt-10 border-t border-slate-200 pt-8">
              <h2 className="font-heading text-xl font-bold text-primary">סוגי נכסים נוספים</h2>
              <ul className="mt-4 flex flex-wrap gap-3">
                {otherSolutions.map((other) => (
                  <li key={other.slug}>
                    <Link
                      href={`/solutions/${other.slug}/`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-slate-50 px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                    >
                      <ServiceIcon
                        name={other.icon}
                        className="h-3.5 w-3.5 shrink-0 text-secondary"
                      />
                      {other.title}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/solutions/"
                    className="inline-flex min-h-11 items-center rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-secondary ring-1 ring-slate-200 transition hover:ring-secondary"
                  >
                    לכל סוגי הנכסים
                  </Link>
                </li>
              </ul>
            </div>
          )}
        </Container>
      </section>

      {solution.faqs.length > 0 && (
        <FaqAccordion items={solution.faqs} title={`שאלות נפוצות — ${solution.name}`} />
      )}

      <LeadCaptureSection />
      <JsonLd data={solutionJsonLd(solution)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      {solution.faqs.length > 0 && <JsonLd data={faqPageJsonLd(solution.faqs)} />}
    </>
  );
}
