import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { faqs } from "@/data/faqs";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { FieldStrip } from "@/components/images/FieldStrip";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "שאלות נפוצות",
  description: `תשובות לשאלות הנפוצות ביותר על התקנת מצלמות אבטחה, מערכות אזעקה, מחירים, אחריות וליווי בבנייה. לא מצאתם תשובה? חייגו ${SITE.phone}.`,
  path: "/faq",
});

export default function FaqPage() {
  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "שאלות נפוצות", path: "/faq" },
  ];

  return (
    <>
      <PageHeader
        title="שאלות נפוצות"
        subtitle="כל מה שחשוב לדעת לפני שמתחילים — בשקיפות מלאה."
        breadcrumbs={breadcrumbs}
      />
      <FieldStrip route="/faq/" cols={2} band />
      <FaqAccordion items={faqs} title="התשובות שחיפשתם" />
      <LeadCaptureSection />
      <JsonLd data={faqPageJsonLd(faqs)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
