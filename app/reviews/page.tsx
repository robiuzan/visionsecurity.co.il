import type { Metadata } from "next";
import { Clock, Handshake, Wrench } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { Testimonials } from "@/components/sections/Testimonials";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "המלצות לקוחות",
  description:
    "לקוחות של וויז'ן סקיוריטי מספרים: ליווי אישי, עמידה בזמנים, התקנה נקייה ושירות אחרי מכירה. קראו המלצות וצפו בביקורות Google.",
  path: "/reviews",
});

const highlights = [
  {
    icon: Handshake,
    title: "יחסי אמון עם קבלנים",
    text: "שיתופי פעולה ארוכי טווח מול יזמים וקבלנים בשטח.",
  },
  { icon: Clock, title: "עמידה בזמנים", text: "מגיעים בזמן ומדייקים במפרט — בלי עיכובים מיותרים." },
  { icon: Wrench, title: "שירות אחרי מכירה", text: "נשארים לצידכם עם תמיכה טכנית שוטפת ואחריות." },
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
