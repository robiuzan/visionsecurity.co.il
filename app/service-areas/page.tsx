import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { cities } from "@/data/cities";
import { SITE } from "@/lib/site";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { FieldStrip } from "@/components/images/FieldStrip";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "אזורי שירות",
  description:
    "וויז'ן סקיוריטי מתקינה מצלמות אבטחה ומערכות אזעקה במרכז הארץ, גוש דן והשרון — ובשירות ארצי בתיאום. בחרו את העיר שלכם.",
  path: "/service-areas",
});

/** Regions in first-seen order from data/cities.ts (גוש דן, השרון). */
const regions = Array.from(new Set(cities.map((city) => city.region)));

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
      <FieldStrip route="/service-areas/" band />

      {/* Answer block (content-standards.md §5) */}
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <h2 className="font-heading text-2xl font-bold text-primary">
            איפה וויז'ן סקיוריטי נותנת שירות?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">
            וויז'ן סקיוריטי מתקינה מצלמות אבטחה, מערכות אזעקה, אינטרקום ובקרת כניסה במרכז הארץ, בגוש
            דן ובשרון — ובפרויקטים גדולים גם בשירות ארצי בתיאום מראש. לכל עיר באזור יש עמוד משלה, עם
            מה שמאפיין את הבנייה בה ושאלות שעולות דווקא שם. לא מצאתם את העיר שלכם? חייגו — ייתכן
            שאנחנו מגיעים גם אליה בתיאום.
          </p>
          {/* Derived from data/cities.ts so a new city never leaves this sentence stale */}
          <p className="mt-4 leading-relaxed text-slate-700">
            הערים שיש להן עמוד משלהן —{" "}
            {regions.map((region, index) => (
              <span key={region}>
                {index > 0 && " · "}ב{region}:{" "}
                {cities
                  .filter((city) => city.region === region)
                  .map((city) => city.name)
                  .join(", ")}
              </span>
            ))}
            .
          </p>
          <p className="mt-4 leading-relaxed text-slate-600">
            ההתקנה תמיד מתואמת מראש: שיחה קצרה, אפיון בנכס, הצעה מסודרת ומועד התקנה — כך שכשאנחנו
            מגיעים, העבודה מרוכזת ויעילה ואתם יודעים בדיוק מה צפוי.
          </p>
        </Container>
      </section>

      {/* City grid, grouped by the coverage region each city belongs to */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-bold text-primary sm:text-3xl">
              בחרו את העיר שלכם
            </h2>
            <p className="mt-3 text-slate-600">
              התקנה מקצועית, ליווי אישי ותכנון שמתאים לבנייה המקומית.
            </p>
          </Reveal>

          {regions.map((region) => (
            <div key={region} className="mt-10">
              <h3 className="font-heading text-lg font-bold text-primary">ערים ב{region}</h3>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {cities
                  .filter((city) => city.region === region)
                  .map((city) => (
                    <li key={city.slug}>
                      <Link
                        href={`/service-areas/${city.slug}/`}
                        className="flex items-center justify-center gap-2 rounded-card bg-white px-4 py-4 text-center text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
                      >
                        <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
                        {city.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd
        data={collectionPageJsonLd({
          name: "אזורי שירות",
          description: `הערים שבהן וויז'ן סקיוריטי מתקינה מערכות אבטחה — ${SITE.coverageLine}.`,
          path: "/service-areas",
          items: cities.map((city) => ({
            name: city.name,
            path: `/service-areas/${city.slug}`,
          })),
        })}
      />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
