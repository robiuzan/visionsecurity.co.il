import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Phone } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { cities, getCityBySlug, getNearbyCities } from "@/data/cities";
import { SITE, TEL_HREF } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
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
    description: `התקנת מצלמות אבטחה, אזעקה, אינטרקום ובקרת כניסה ב${city.name} — עם ליווי אישי, טכנאים מוסמכים ומחיר הוגן. וויז'ן סקיוריטי. חייגו 055-6601006.`,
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

  return (
    <>
      <PageHeader
        title={`אבטחה ומצלמות ב${city.name}`}
        subtitle={`מתקינים ומלווים לקוחות ב${city.name} והסביבה — מצלמות אבטחה, אזעקה, אינטרקום ובקרת כניסה, עם שירות אישי ומהיר.`}
        breadcrumbs={breadcrumbs}
      >
        <ButtonLink href={TEL_HREF} data-cta={`city-${city.slug}-call`} variant="accent" size="lg">
          <Phone className="h-5 w-5" aria-hidden="true" />
          חייגו עכשיו: <span dir="ltr">{SITE.phone}</span>
        </ButtonLink>
      </PageHeader>

      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl text-lg leading-relaxed text-slate-700">
          <p>
            מחפשים חברת אבטחה מקצועית ב{city.name}? וויז'ן סקיוריטי מתקינה מערכות מצלמות אבטחה,
            אזעקה ומיגון, אינטרקום ובקרת כניסה לבתים, לעסקים ולפרויקטי בנייה באזור. אנחנו מתכננים כל
            פתרון בהתאמה אישית, מתקינים בצורה נקייה ומלווים אתכם גם אחרי.
          </p>
          <p className="mt-4">
            כתושבי {city.name}, תיהנו מליווי אישי, טכנאים מוסמכים למתח נמוך ומחיר הוגן — בלי לשלם על
            מה שלא צריך. שירות זמין ב{SITE.coverageLine}.
          </p>
        </Container>
      </section>

      <ServicesGrid
        title={`השירותים שלנו ב${city.name}`}
        subtitle="פתרון אבטחה מלא, מצוות מומחים אחד."
      />

      {/* Nearby cities — keeps the cluster internally linked in both directions */}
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                >
                  <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                  מצלמות אבטחה ב{nearby.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/service-areas/"
                className="inline-flex items-center rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-secondary ring-1 ring-slate-200 transition hover:ring-secondary"
              >
                לכל אזורי השירות
              </Link>
            </li>
          </ul>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
