import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { EMERGENCY_LINE, SITE, TEL_HREF, whatsappUrl } from "@/lib/site";
import { Container } from "@/components/ui/Container";

/**
 * Post-submit landing page. noindex BY DESIGN, and deliberately absent from
 * app/sitemap.ts staticPaths — it exists to give GTM a conversion pageview
 * and the visitor a next step, not to rank.
 */
export const metadata: Metadata = buildMetadata({
  title: "הפנייה התקבלה",
  description: "תודה על הפנייה — נחזור אליכם בהקדם בשעות הפעילות.",
  path: "/contact/thank-you",
  noindex: true,
});

export default function ThankYouPage() {
  return (
    <section className="bg-slate-50 py-20 sm:py-28">
      <Container className="max-w-xl">
        <div className="flex flex-col items-center gap-4 rounded-card bg-white p-8 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
          <CheckCircle2 className="h-14 w-14 text-emerald-500" aria-hidden="true" />
          <h1 className="font-heading text-3xl font-bold text-primary">הפנייה התקבלה — תודה!</h1>
          <p className="text-slate-600">
            קיבלנו את הפרטים ונחזור אליכם בהקדם בשעות הפעילות ({SITE.hours.weekdays} ·{" "}
            {SITE.hours.friday}).
          </p>
          {/* «ישירות» only within the hours named above; after them, the 24/7 emergency line
              (business-facts §K) at the number shown, the same as the call button below — with no
              response time. */}
          <p className="text-sm text-slate-500">
            ממהרים? בשעות האלה אפשר לדבר איתנו ישירות — בטלפון או בוואטסאפ. מחוץ להן:{" "}
            {EMERGENCY_LINE} במספר{" "}
            <span dir="ltr" className="whitespace-nowrap">
              {SITE.phone}
            </span>
            .
          </p>
          <div className="mt-1 flex flex-col gap-3 sm:flex-row">
            <a
              href={TEL_HREF}
              data-cta="thankyou-call"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white transition hover:brightness-110"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span dir="ltr">{SITE.phone}</span>
            </a>
            <a
              href={whatsappUrl("שלום, השארתי עכשיו פנייה באתר ואשמח לתאם שיחה")}
              data-cta="thankyou-whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-primary transition hover:brightness-95"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              המשך בוואטסאפ
            </a>
          </div>
          <Link
            href="/"
            className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-secondary hover:underline"
          >
            חזרה לדף הבית
          </Link>
        </div>
      </Container>
    </section>
  );
}
