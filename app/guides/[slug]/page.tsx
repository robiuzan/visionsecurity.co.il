import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, CheckCircle2, Phone } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { formatGuideDate, getGuideBySlug, guides } from "@/data/guides";
import { getServiceBySlug } from "@/data/services";
import { SITE, TEL_HREF } from "@/lib/site";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/structured-data";
import type { Guide, Service } from "@/lib/types";
import { serviceHref } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";
import { Figure } from "@/components/images/Figure";
import { imageFor, leadSlotOf } from "@/lib/images";
import { renderInlineLinks } from "@/lib/inline-links";

interface GuidePageProps {
  params: { slug: string };
}

export function generateStaticParams(): Array<{ slug: string }> {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export function generateMetadata({ params }: GuidePageProps): Metadata {
  const guide = getGuideBySlug(params.slug);
  if (!guide) {
    return buildMetadata({ title: "מדריך לא נמצא", noindex: true });
  }
  return buildMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
  });
}

export default function GuidePage({ params }: GuidePageProps) {
  const guide = getGuideBySlug(params.slug);
  if (!guide) {
    notFound();
  }

  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "מדריכים", path: "/guides" },
    { name: guide.title, path: `/guides/${guide.slug}` },
  ];

  const relatedServices = guide.relatedServices
    .map((slug) => getServiceBySlug(slug))
    .filter((s): s is Service => s !== undefined);
  const relatedGuides = guide.relatedGuides
    .map((slug) => getGuideBySlug(slug))
    .filter((g): g is Guide => g !== undefined);

  // Page images (CLAUDE.md §15). The answer stays first; the lead image follows it.
  const route = `/guides/${guide.slug}/`;
  const leadImage = imageFor(route, "lead");
  const mid = imageFor(route, "mid");
  const lead = leadSlotOf(route, ["lead", "mid"]);

  return (
    <>
      <PageHeader title={guide.title} subtitle={guide.description} breadcrumbs={breadcrumbs}>
        <p className="inline-flex items-center gap-2 text-sm text-slate-300">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          עודכן <span dir="ltr">{formatGuideDate(guide.dateModified)}</span> · מאת {SITE.name}
        </p>
      </PageHeader>

      <article className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          {/* The whole answer in the first 60 words, before any preamble */}
          <p className="rounded-card border-s-4 border-accent bg-slate-50 p-6 text-lg leading-relaxed text-slate-800">
            {guide.answer}
          </p>
          {leadImage && <Figure image={leadImage} priority={lead === "lead"} className="mt-10" />}

          {guide.sections.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="font-heading text-2xl font-bold text-primary">{section.heading}</h2>

              {section.intro?.map((paragraph, i) => (
                <p
                  key={`${section.heading}-i-${i}`}
                  className="mt-4 leading-relaxed text-slate-700"
                >
                  {renderInlineLinks(paragraph)}
                </p>
              ))}

              {section.table && (
                // The table is wider than a phone, so this box scrolls sideways. A scroll box must
                // be reachable by keyboard (WCAG 2.1.1 — axe `scrollable-region-focusable` flagged
                // every guide table at 375 px until 2026-11-14): focusable, named, focus visible.
                // The name is the visible heading alone: the table inside announces itself.
                <div
                  role="region"
                  aria-label={section.heading}
                  tabIndex={0}
                  className="mt-5 overflow-x-auto rounded-card ring-1 ring-slate-200 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden"
                >
                  <table className="w-full min-w-[540px] border-collapse text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {section.table.headers.map((header, i) => (
                          <th
                            key={`${section.heading}-h-${i}`}
                            scope="col"
                            className="px-4 py-3 text-start font-heading font-bold text-primary"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row, r) => (
                        <tr key={`${section.heading}-r-${r}`} className="border-t border-slate-200">
                          {row.map((cell, c) => (
                            <td
                              key={`${section.heading}-r-${r}-c-${c}`}
                              className={
                                c === 0
                                  ? "px-4 py-3 font-medium text-primary"
                                  : "px-4 py-3 text-slate-700"
                              }
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.bullets && (
                <ul className="mt-5 flex flex-col gap-3">
                  {section.bullets.map((item, i) => (
                    <li
                      key={`${section.heading}-b-${i}`}
                      className="flex items-start gap-3 text-slate-700"
                    >
                      <CheckCircle2
                        className="mt-1 h-5 w-5 shrink-0 text-secondary"
                        aria-hidden="true"
                      />
                      <span>{renderInlineLinks(item)}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.paragraphs?.map((paragraph, i) => (
                <p
                  key={`${section.heading}-p-${i}`}
                  className="mt-4 leading-relaxed text-slate-700"
                >
                  {renderInlineLinks(paragraph)}
                </p>
              ))}
              {section.figure === "mid" && mid && (
                <Figure image={mid} priority={lead === "mid"} className="mt-8" />
              )}
            </section>
          ))}

          {/* In-copy routes into the commercial pages */}
          <div className="mt-14 rounded-card bg-primary p-6 text-white sm:p-8">
            <h2 className="font-heading text-xl font-bold">רוצים לדבר על הנכס שלכם?</h2>
            <p className="mt-2 text-sm text-slate-300">
              אפיון קצר בנכס, הצעה מסודרת לפי נקודות, ומועד התקנה מתואם.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <ButtonLink
                href={TEL_HREF}
                data-cta={`guide-${guide.slug}-call`}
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

          <div className="mt-12 border-t border-slate-200 pt-8">
            <h2 className="font-heading text-xl font-bold text-primary">השירותים הרלוונטיים</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {relatedServices.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={serviceHref(service)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-50 px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                  >
                    {service.title}
                    <ArrowLeft className="h-4 w-4 text-secondary" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {relatedGuides.length > 0 && (
            <div className="mt-10 border-t border-slate-200 pt-8">
              <h2 className="font-heading text-xl font-bold text-primary">מדריכים נוספים</h2>
              <ul className="mt-4 flex flex-col gap-3">
                {relatedGuides.map((related) => (
                  <li key={related.slug}>
                    <Link
                      href={`/guides/${related.slug}/`}
                      className="inline-flex min-h-11 items-center gap-2 font-medium text-secondary hover:underline"
                    >
                      {related.title}
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/guides/"
                    className="inline-flex min-h-11 items-center rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-secondary ring-1 ring-slate-200 transition hover:ring-secondary"
                  >
                    לכל המדריכים
                  </Link>
                </li>
              </ul>
            </div>
          )}
        </Container>
      </article>

      <LeadCaptureSection />
      <JsonLd data={articleJsonLd(guide)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
