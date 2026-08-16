import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Phone } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { cities, getCityBySlug } from "@/data/cities";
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
        <ButtonLink href={TEL_HREF} variant="accent" size="lg">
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

      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
