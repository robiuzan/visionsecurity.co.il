import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "השירותים שלנו",
  description:
    "מצלמות אבטחה, מערכות אזעקה, אינטרקום, בקרת כניסה, תשתיות מתח נמוך וליווי פרויקטים בבנייה — פתרון אבטחה מלא מצוות אחד, בליווי אישי ובמחיר הוגן.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        title="השירותים שלנו"
        subtitle="מעטפת הגנה מלאה לבית, לעסק ולפרויקט — מתוכננת, מותקנת ומלווה על ידי צוות מומחי מתח נמוך אחד."
        breadcrumbs={[
          { name: "בית", path: "/" },
          { name: "שירותים", path: "/services" },
        ]}
      />
      <ServicesGrid
        title="בחרו את השירות המתאים לכם"
        subtitle="כל שירות כולל אפיון, תכנון, התקנה מקצועית ושירות אחרי מכירה."
      />
      <LeadCaptureSection />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "בית", path: "/" },
          { name: "שירותים", path: "/services" },
        ])}
      />
    </>
  );
}
