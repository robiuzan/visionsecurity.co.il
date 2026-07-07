import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "צור קשר",
  description:
    "צרו קשר עם וויז'ן סקיוריטי — חייגו 055-6601006, שלחו וואטסאפ או השאירו פרטים לקבלת הצעת מחיר. שירות במרכז, גוש דן, השרון וארצי בתיאום.",
  path: "/contact",
});

export default function ContactPage() {
  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "צור קשר", path: "/contact" },
  ];

  return (
    <>
      <PageHeader
        title="דברו איתנו"
        subtitle="נשמח לשמוע מה אתם צריכים ולבנות יחד פתרון מותאם — בליווי אישי ובמחיר הוגן."
        breadcrumbs={breadcrumbs}
      />
      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
