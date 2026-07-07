import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { cities } from "@/data/cities";
import { SITE } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "אזורי שירות",
  description:
    "וויז'ן סקיוריטי מתקינה מצלמות אבטחה ומערכות אזעקה במרכז הארץ, גוש דן והשרון — ובשירות ארצי בתיאום. בחרו את העיר שלכם.",
  path: "/service-areas",
});

export default function ServiceAreasPage() {
  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "אזורי שירות", path: "/service-areas" },
  ];

  return (
    <>
      <PageHeader
        title="אזורי השירות שלנו"
        subtitle={`אנחנו נותנים שירות ב${SITE.coverageLine}.`}
        breadcrumbs={breadcrumbs}
      />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-bold text-primary sm:text-3xl">
              בחרו את העיר שלכם
            </h2>
            <p className="mt-3 text-slate-600">
              התקנה מקצועית, ליווי אישי ושירות מהיר — קרוב אליכם.
            </p>
          </Reveal>

          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {cities.map((city) => (
              <li key={city.slug}>
                <Link
                  href={`/service-areas/${city.slug}`}
                  className="flex items-center justify-center gap-2 rounded-card bg-slate-50 px-4 py-4 text-center text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:bg-white hover:ring-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
                  {city.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
