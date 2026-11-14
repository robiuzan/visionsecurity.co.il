import type { Metadata } from "next";
import { FileText, Handshake, ShieldCheck } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { EMERGENCY_LINE, SITE, trustFactText } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { Testimonials } from "@/components/sections/Testimonials";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "המלצות לקוחות",
  // Confirmed facts only (business-facts §A, §D/§J, §G, §K). The testimonials on this page are the
  // owner's open decision (golden rule 2): the snippet never sums them up or points at reviews.
  // No founding year until the owner confirms it (the roster still lists foundedYear in
  // `_needsConfirmation` — docs/manifest-assumptions.md, business-facts §A).
  description: `מה מקבלים מ${SITE.name}: ${trustFactText("supervision")}, ${trustFactText("warranty")}, ${trustFactText("survey")} ו${EMERGENCY_LINE}. חייגו ${SITE.phone}.`,
  path: "/reviews",
});

/**
 * Company facts, never testimonial content (business-facts §C): the one project manager (CLAUDE.md
 * §1, as on /construction/), the quote rule (§K) and the warranty (TRUST_FACTS, §D/§J). /reviews/
 * carries no image, so the project-manager line is clear of §15 D19.
 */
const highlights = [
  {
    icon: Handshake,
    title: "ליווי מול הקבלן",
    text: "מנהל פרויקט אחד שמתאם מול היזם, הקבלן ומנהל העבודה.",
  },
  { icon: FileText, title: "הצעה מפורטת", text: "מה שלא כתוב בהצעה לא מופיע בחשבון." },
  { icon: ShieldCheck, title: "אחריות", text: `${trustFactText("warranty")}.` },
];

export default function ReviewsPage() {
  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "המלצות", path: "/reviews" },
  ];

  return (
    <>
      <PageHeader
        title="מה הלקוחות שלנו אומרים"
        subtitle="שקט נפשי, שקיפות והתקנה נקייה — הערך האמיתי מורגש בסוף התהליך."
        breadcrumbs={breadcrumbs}
      />

      <Testimonials />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {highlights.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="flex h-full flex-col rounded-card bg-slate-50 p-6 ring-1 ring-slate-100">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-accent">
                    <item.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-heading text-lg font-bold text-primary">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
