import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, CalendarDays } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { formatGuideDate, guides } from "@/data/guides";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { PageHeader } from "@/components/sections/PageHeader";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";
import { Figure } from "@/components/images/Figure";
import { imageFor, thumbsFor } from "@/lib/images";

export const metadata: Metadata = buildMetadata({
  title: "מדריכים",
  description:
    "מדריכים מעשיים על אבטחה לבית, לעסק ולבניין: מה משפיע על המחיר, חוטי או אלחוטי, מתי משלבים תשתית בבנייה, ובקרת כניסה לוועד הבית — בלי ז׳רגון ובלי מכירה.",
  path: "/guides",
});

const breadcrumbs = [
  { name: "בית", path: "/" },
  { name: "מדריכים", path: "/guides" },
];

export default function GuidesPage() {
  return (
    <>
      <PageHeader
        title="מדריכים"
        subtitle="התשובות שאנחנו נותנים בטלפון, כתובות פעם אחת כמו שצריך — כדי שתגיעו לשיחה כשאתם כבר יודעים מה אתם רוצים."
        breadcrumbs={breadcrumbs}
      />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-bold text-primary sm:text-3xl">
              מה כדאי לדעת לפני שמתקשרים?
            </h2>
            <p className="mt-3 text-slate-600">
              כל מדריך עונה על שאלה אחת שלקוחות באמת שואלים — ופותח בתשובה, לא בהקדמה.
            </p>
          </Reveal>

          <ul className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {guides.map((guide, index) => {
              // the card's own title and text are the description of its thumbnail (D18). Matched by
              // the guide's lead image, not by route: a reused lead keeps the route it was made for.
              const leadId = imageFor(`/guides/${guide.slug}/`, "lead")?.id;
              const thumb = thumbsFor("/guides/").find((t) => t.id === leadId);
              const firstThumb = thumbsFor("/guides/")[0]?.id;
              return (
                <li key={guide.slug}>
                  <Reveal delay={index * 0.05}>
                    <Link
                      href={`/guides/${guide.slug}/`}
                      className="group flex h-full flex-col rounded-card bg-slate-50 p-6 ring-1 ring-slate-200 transition hover:bg-white hover:ring-secondary focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden"
                    >
                      {thumb ? (
                        <Figure
                          image={thumb}
                          thumbnail
                          caption={false}
                          priority={thumb.id === firstThumb}
                        />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-accent">
                          <BookOpen className="h-5 w-5" aria-hidden="true" />
                        </span>
                      )}
                      <h3 className="mt-4 font-heading text-xl font-bold text-primary">
                        {guide.title}
                      </h3>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                        {guide.description}
                      </p>
                      <div className="mt-5 flex items-center justify-between text-sm">
                        <span className="inline-flex items-center gap-1.5 text-slate-500">
                          <CalendarDays className="h-4 w-4" aria-hidden="true" />
                          <span dir="ltr">{formatGuideDate(guide.dateModified)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-secondary">
                          לקריאה
                          <ArrowLeft
                            className="h-4 w-4 transition group-hover:-translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd
        data={collectionPageJsonLd({
          name: "מדריכים",
          description:
            "מדריכים מעשיים על אבטחה לבית, לעסק ולבניין — מה משפיע על המחיר, חוטי מול אלחוטי, תשתית בבנייה ובקרת כניסה לוועד בית.",
          path: "/guides",
          items: guides.map((guide) => ({
            name: guide.title,
            path: `/guides/${guide.slug}`,
          })),
        })}
      />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
