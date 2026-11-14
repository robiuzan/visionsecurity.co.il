import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Phone } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { cities, getCityBySlug, getNearbyCities, getOtherCities } from "@/data/cities";
import { SITE, TEL_HREF, trustFactText } from "@/lib/site";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { TrustStrip } from "@/components/ui/TrustStrip";
import { PageHeader } from "@/components/sections/PageHeader";
import { Figure } from "@/components/images/Figure";
import { imageFor, leadSlotOf } from "@/lib/images";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

interface CityPageProps {
  params: { city: string };
}

export function generateStaticParams(): Array<{ city: string }> {
  return cities.map((city) => ({ city: city.slug }));
}

export function generateMetadata({ params }: CityPageProps): Metadata {
  const city = getCityBySlug(params.city);
  if (!city) {
    return buildMetadata({ title: "אזור שירות לא נמצא", noindex: true });
  }
  return buildMetadata({
    title: `מצלמות אבטחה ומערכות אזעקה ב${city.name}`,
    description: `התקנת מצלמות אבטחה, אזעקה, אינטרקום ובקרת כניסה ב${city.name} — עם ליווי אישי, התמחות במתח נמוך ומחיר הוגן. ${SITE.name}. חייגו ${SITE.phone}.`,
    path: `/service-areas/${city.slug}`,
  });
}

export default function CityPage({ params }: CityPageProps) {
  const city = getCityBySlug(params.city);
  if (!city) {
    notFound();
  }

  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "אזורי שירות", path: "/service-areas" },
    { name: city.name, path: `/service-areas/${city.slug}` },
  ];

  // Page images (CLAUDE.md §15): the city's building type, never a person, never a shared file.
  const route = `/service-areas/${city.slug}/`;
  const main = imageFor(route, "main");
  const detail = imageFor(route, "detail");
  const lead = leadSlotOf(route, ["main", "detail"]);

  return (
    <>
      <PageHeader
        title={`מצלמות אבטחה ומערכות אזעקה ב${city.name}`}
        subtitle={`מתקינים ומלווים לקוחות ב${city.name} והסביבה — מצלמות אבטחה, אזעקה, אינטרקום ובקרת כניסה, עם שירות אישי ותכנון שמתאים לנכס.`}
        breadcrumbs={breadcrumbs}
        media={main && <Figure image={main} priority={lead === "main"} tone="dark" />}
      >
        <ButtonLink href={TEL_HREF} data-cta={`city-${city.slug}-call`} variant="accent" size="lg">
          <Phone className="h-5 w-5" aria-hidden="true" />
          חייגו עכשיו: <span dir="ltr">{SITE.phone}</span>
        </ButtonLink>
        {/* The confirmed facts, as on the service pages; no owner line (§15 D19) */}
        <TrustStrip excludeOwner className="mt-6" />
      </PageHeader>

      {/* Answer block (content-standards.md §5) — the unit a snippet or an AI assistant lifts */}
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <h2 className="font-heading text-2xl font-bold text-primary">
            האם וויז'ן סקיוריטי נותנת שירות ב{city.name}?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">{city.intro}</p>

          <h2 className="mt-12 font-heading text-2xl font-bold text-primary">
            אבטחה שמתאימה לבנייה של {city.name}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">{city.buildingStock}</p>
          {detail && <Figure image={detail} priority={lead === "detail"} className="mt-8" />}
          <p className="mt-4 leading-relaxed text-slate-600">{city.localNote}</p>
        </Container>
      </section>

      <ServicesGrid
        title={`השירותים שלנו ב${city.name}`}
        subtitle={`פתרון אבטחה מלא מצוות אחד — ${trustFactText("low-voltage")}.`}
      />

      {city.faqs.length > 0 && (
        <FaqAccordion
          items={city.faqs}
          title={`שאלות נפוצות — ${city.name}`}
          subtitle="שאלות שעולות דווקא כאן. לא מצאתם תשובה? חייגו אלינו."
        />
      )}

      {/* Nearby cities, then the rest of the cluster — every city page links all nine siblings */}
      <section className="bg-white py-12 sm:py-16" aria-labelledby="nearby-cities-title">
        <Container>
          <h2 id="nearby-cities-title" className="font-heading text-xl font-bold text-primary">
            ערים נוספות באזור
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {getNearbyCities(city).map((nearby) => (
              <li key={nearby.slug}>
                <Link
                  href={`/service-areas/${nearby.slug}/`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-slate-50 px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                >
                  <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                  מצלמות אבטחה ב{nearby.name}
                </Link>
              </li>
            ))}
          </ul>

          <h3 className="mt-8 font-heading text-lg font-bold text-primary">
            שאר הערים באזורי השירות
          </h3>
          <ul className="mt-4 flex flex-wrap gap-3">
            {getOtherCities(city).map((other) => (
              <li key={other.slug}>
                <Link
                  href={`/service-areas/${other.slug}/`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-slate-50 px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                >
                  <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                  {other.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/service-areas/"
                className="inline-flex min-h-11 items-center rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-secondary ring-1 ring-slate-200 transition hover:ring-secondary"
              >
                לכל אזורי השירות
              </Link>
            </li>
          </ul>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      {/* City FAQs are visible above via FaqAccordion — schema-graph.md §6 gates
          FAQPage on genuinely local, visible content, which now exists. */}
      {city.faqs.length > 0 && <JsonLd data={faqPageJsonLd(city.faqs)} />}
    </>
  );
}
