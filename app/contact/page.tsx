import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { IN_CORE_AREAS, SITE } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { Figure } from "@/components/images/Figure";
import { imageFor, leadSlotOf } from "@/lib/images";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "צור קשר",
  // 146 characters (keyword-map.md §5). Beyond the core areas: by arrangement (business-facts §K).
  description: `צרו קשר עם ${SITE.name} — חייגו ${SITE.phone}, שלחו וואטסאפ או השאירו פרטים לקבלת הצעת מחיר. שירות ${IN_CORE_AREAS}, ובשאר הארץ בתיאום.`,
  path: "/contact",
});

export default function ContactPage() {
  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "צור קשר", path: "/contact" },
  ];

  // Page images (CLAUDE.md §15). People-free: this column carries the phone number (D19).
  const main = imageFor("/contact/", "main");
  const detail = imageFor("/contact/", "detail");
  const lead = leadSlotOf("/contact/", ["main", "detail"]);

  return (
    <>
      <PageHeader
        title="דברו איתנו"
        subtitle="נשמח לשמוע מה אתם צריכים ולבנות יחד פתרון מותאם — בליווי אישי ובמחיר הוגן."
        breadcrumbs={breadcrumbs}
      />
      <LeadCaptureSection
        aside={
          main || detail ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {main && <Figure image={main} priority={lead === "main"} tone="dark" />}
              {detail && <Figure image={detail} priority={lead === "detail"} tone="dark" />}
            </div>
          ) : undefined
        }
      />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
