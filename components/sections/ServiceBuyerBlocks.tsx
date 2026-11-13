import Link from "next/link";
import { BookOpen, Building2, CheckCircle2, ClipboardCheck } from "lucide-react";
import { getGuideBySlug } from "@/data/guides";
import { getSolutionBySlug } from "@/data/solutions";
import { SITE, TRUST_FACTS } from "@/lib/site";
import type { Guide, Service, Solution } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The service-page blocks a buyer (and an answer engine) looks for, shared by
 * app/services/[slug]/page.tsx and the flagship's canonical page, app/construction/page.tsx
 * (content-standards.md §3). Confirmed facts only: the warranty and area come from lib/site.ts,
 * never typed per service, and there is no price until the owner gives one (business-facts §E1).
 */

/** «בקצרה» — scope, price basis, warranty, area. Sits straight under the answer block, never above it. */
export function AtAGlance({ service, className }: { service: Service; className?: string }) {
  const warranty = TRUST_FACTS.find((fact) => fact.key === "warranty")?.text;
  const rows = [
    { term: "מה כלול", detail: service.atAGlance.includes },
    { term: "ממה נגזר המחיר", detail: service.atAGlance.priceBasis },
    ...(service.atAGlance.duration
      ? [{ term: "משך העבודה", detail: service.atAGlance.duration }]
      : []),
    ...(warranty ? [{ term: "אחריות", detail: warranty }] : []),
    { term: "אזור שירות", detail: SITE.coverageLine },
  ];
  return (
    <div className={cn("rounded-card bg-white p-5 ring-1 ring-slate-200", className)}>
      {/* A <p>, not a heading: the answer-block check reads the first <p> after the question <h2> */}
      <p className="font-heading text-base font-bold text-primary">בקצרה</p>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.term}>
            <dt className="text-xs font-semibold text-secondary">{row.term}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-slate-700">{row.detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** «כמה זה עולה» (cost drivers, never a number) and «מה לבדוק לפני שבוחרים מתקין». */
export function CostAndChecklist({ service, className }: { service: Service; className?: string }) {
  return (
    <div className={className}>
      <h2 className="font-heading text-2xl font-bold text-primary">כמה זה עולה — ממה נגזר המחיר</h2>
      <ul className="mt-5 flex flex-col gap-3">
        {service.costDrivers.map((item) => (
          <li key={item} className="flex items-start gap-3 text-slate-700">
            <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 leading-relaxed text-slate-700">
        ההצעה שלנו מגיעה אחרי סיור ואפיון בנכס ללא עלות, או עיון בתוכניות, ומפרטת כל נקודה, את
        הציוד, את העבודה ומה לא כלול. להסבר מלא ראו{" "}
        <Link href="/pricing/" className="font-semibold text-secondary hover:underline">
          מה קובע את המחיר
        </Link>{" "}
        ואת{" "}
        <Link
          href="/guides/what-affects-security-camera-cost/"
          className="font-semibold text-secondary hover:underline"
        >
          המדריך למחיר מערכת מצלמות
        </Link>
        .
      </p>

      <h2 className="mt-12 font-heading text-2xl font-bold text-primary">
        מה לבדוק לפני שבוחרים מתקין
      </h2>
      <ul className="mt-5 flex flex-col gap-3">
        {service.buyerChecklist.map((item) => (
          <li key={item} className="flex items-start gap-3 text-slate-700">
            <ClipboardCheck className="mt-1 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The topical bridge back up-funnel: guides and property types this service serves. */
export function RelatedReading({ service, className }: { service: Service; className?: string }) {
  const guides = service.relatedGuides
    .map((slug) => getGuideBySlug(slug))
    .filter((guide): guide is Guide => guide !== undefined);
  const solutions = service.relatedSolutions
    .map((slug) => getSolutionBySlug(slug))
    .filter((solution): solution is Solution => solution !== undefined);
  if (guides.length === 0 && solutions.length === 0) return null;

  return (
    <div className={cn("grid gap-10 md:grid-cols-2", className)}>
      {guides.length > 0 && (
        <div>
          <h2 className="font-heading text-xl font-bold text-primary">מדריכים שיעזרו להחליט</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {guides.map((guide) => (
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
      {solutions.length > 0 && (
        <div>
          <h2 className="font-heading text-xl font-bold text-primary">לפי סוג הנכס</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {solutions.map((solution) => (
              <li key={solution.slug}>
                <Link
                  href={`/solutions/${solution.slug}/`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                >
                  <Building2 className="h-4 w-4 text-secondary" aria-hidden="true" />
                  {solution.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
