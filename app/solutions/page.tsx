import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { IN_CORE_AREAS, SITE } from "@/lib/site";
import { solutions } from "@/data/solutions";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { PageHeader } from "@/components/sections/PageHeader";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";
import { Figure } from "@/components/images/Figure";
import { thumbsFor } from "@/lib/images";

export const metadata: Metadata = buildMetadata({
  title: "פתרונות אבטחה לפי סוג נכס",
  description: `אבטחה שמתאימה לנכס שלכם: בית פרטי, עסק וחנות, בניין מגורים וועד בית, משרדים, אתר בנייה, מחסן ותעשייה — מה כולל כל פתרון ומאיפה מתחילים. חייגו ${SITE.phone}.`,
  path: "/solutions",
});

const breadcrumbs = [
  { name: "בית", path: "/" },
  { name: "פתרונות לפי סוג נכס", path: "/solutions" },
];

export default function SolutionsPage() {
  return (
    <>
      <PageHeader
        title="פתרונות אבטחה לפי סוג נכס"
        subtitle="אותן מערכות, תכנון שונה לגמרי: מה שנכון לבית פרטי לא נכון למחסן, ומה שמתאים למשרד לא מתאים לוועד בית."
        breadcrumbs={breadcrumbs}
      />

      {/* Answer block */}
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <h2 className="font-heading text-2xl font-bold text-primary">
            איך בוחרים פתרון אבטחה לפי סוג הנכס?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">
            מתחילים מהנכס, לא מהציוד: בבית פרטי השאלה היא ההיקף — חצר, שערים וכניסות; בעסק — הקופה,
            המחסן ומה קורה אחרי שעות הפעילות; בבניין מגורים — מי נכנס ומי מנהל; במשרד — הרשאות
            לעובדים ולאורחים; באתר בנייה — התזמון לפני סגירת הקירות; ובמחסן — עמידות וכיסוי של שערים
            ורציפים. כל עמוד כאן מפרט מה כולל הפתרון ומאיפה מתחילים.
          </p>
        </Container>
      </section>

      <section className="bg-slate-50 py-16 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {solutions.map((solution, index) => {
              // the card's own title and text are the description of its thumbnail (D18)
              const thumb = thumbsFor("/solutions/").find(
                (t) => t.route === `/solutions/${solution.slug}/`,
              );
              const firstThumb = thumbsFor("/solutions/")[0]?.id;
              return (
                <Reveal key={solution.slug} delay={index * 0.05}>
                  <Link
                    href={`/solutions/${solution.slug}/`}
                    className="group flex h-full flex-col rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:ring-secondary focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden"
                  >
                    {thumb ? (
                      <Figure
                        image={thumb}
                        thumbnail
                        caption={false}
                        priority={thumb.id === firstThumb}
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-accent">
                        <ServiceIcon name={solution.icon} className="h-6 w-6" />
                      </span>
                    )}
                    <h3 className="mt-4 font-heading text-lg font-bold text-primary">
                      {solution.name}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {/* The card text is its thumbnail's description (D18): the answer's first
                          whole sentence, so a card never stops mid-phrase. Words that describe a
                          rendering never present it as a place (CLAUDE.md §15), so the area the
                          answer states is cut out — only the IN_CORE_AREAS phrase is matched, so
                          the answers must word the area with it. The page itself says where we
                          work. */}
                      {(solution.answer.split(/(?<=\.)\s/)[0] ?? solution.answer).replace(
                        ` ${IN_CORE_AREAS}`,
                        "",
                      )}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-secondary">
                      לפתרון המלא
                      <ArrowLeft
                        className="h-4 w-4 transition group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd
        data={collectionPageJsonLd({
          name: "פתרונות אבטחה לפי סוג נכס",
          description:
            "ששת סוגי הנכסים שוויז'ן סקיוריטי מאבטחת — בית פרטי, עסק וחנות, בניין מגורים, משרדים, אתר בנייה ומחסן ותעשייה.",
          path: "/solutions",
          items: solutions.map((solution) => ({
            name: solution.title,
            path: `/solutions/${solution.slug}`,
          })),
        })}
      />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
