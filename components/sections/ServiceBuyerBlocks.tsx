import Link from "next/link";
import { ArrowLeft, BookOpen, Building2, CheckCircle2, ClipboardCheck, MapPin } from "lucide-react";
import { cities } from "@/data/cities";
import { getGuideBySlug } from "@/data/guides";
import { getRelatedServices } from "@/data/services";
import { getSolutionBySlug } from "@/data/solutions";
import { SITE, TRUST_FACTS, trustFactText } from "@/lib/site";
import type { Guide, Service, Solution } from "@/lib/types";
import { cn, serviceHref } from "@/lib/utils";

/**
 * The service-page blocks a buyer (and an answer engine) looks for, shared by
 * app/services/[slug]/page.tsx and the flagship's canonical page, app/construction/page.tsx
 * (content-standards.md §3). Confirmed facts only: the warranty, the free survey and the area come
 * from lib/site.ts, never typed per service, and there is no price until the owner gives one
 * (business-facts §E1, §K).
 */

/**
 * «בקצרה» — scope, price basis, duration where confirmed, warranty, area. Sits straight under the
 * answer block, never above it.
 */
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

/**
 * «כמה זה עולה» (cost drivers, never a number) and «מה לבדוק לפני שבוחרים מתקין». The quote line
 * reads the free survey from lib/site.ts. The one cost guide is about cameras, so only the camera
 * page links it.
 */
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
        ההצעה שלנו מגיעה אחרי {trustFactText("survey")}, או עיון בתוכניות, ומפרטת כל נקודה, את
        הציוד, את העבודה ומה לא כלול. להסבר מלא ראו{" "}
        <Link href="/pricing/" className="font-semibold text-secondary hover:underline">
          מה קובע את המחיר
        </Link>
        {service.slug === "cctv" && (
          <>
            {" "}
            ואת{" "}
            <Link
              href="/guides/what-affects-security-camera-cost/"
              className="font-semibold text-secondary hover:underline"
            >
              המדריך למחיר מערכת מצלמות
            </Link>
          </>
        )}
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

/**
 * «שירותים נוספים» — every sibling service, the most relevant first (RELATED_SERVICES in
 * data/services.ts), then the services hub. Links go through serviceHref, so the flagship lands on
 * /construction/, never on its canonicalised twin.
 */
export function RelatedServices({ service, className }: { service: Service; className?: string }) {
  const related = getRelatedServices(service.slug);
  return (
    <div className={className}>
      <h2 className="font-heading text-xl font-bold text-primary">שירותים נוספים</h2>
      <ul className="mt-4 flex flex-wrap gap-3">
        {related.map((item) => (
          <li key={item.slug}>
            <Link
              href={serviceHref(item)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
            >
              {item.title}
              <ArrowLeft className="h-4 w-4 text-secondary" aria-hidden="true" />
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/services/"
            className="inline-flex min-h-11 items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-secondary ring-1 ring-slate-200 transition hover:ring-secondary"
          >
            לכל השירותים
          </Link>
        </li>
      </ul>
    </div>
  );
}

/** «איפה אנחנו מתקינים» — the coverage line, then a chip for every city page. */
export function ServiceCities({ className }: { className?: string }) {
  return (
    <div className={className}>
      <h2 className="font-heading text-xl font-bold text-primary">איפה אנחנו מתקינים</h2>
      {/* The coverage line ends in a way of working, not a place: a full stop before the cities,
          never a ב in front of it (lib/site.ts) */}
      <p className="mt-2 text-sm text-slate-600">
        {SITE.coverageLine}. בין הערים שבהן אנחנו מתקינים:
      </p>
      <ul className="mt-4 flex flex-wrap gap-3">
        {cities.map((city) => (
          <li key={city.slug}>
            <Link
              href={`/service-areas/${city.slug}/`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
            >
              <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              {city.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
