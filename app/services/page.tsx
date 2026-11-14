import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { services } from "@/data/services";
import { cities } from "@/data/cities";
import { SITE, trustFactText } from "@/lib/site";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { FieldStrip } from "@/components/images/FieldStrip";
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
        subtitle="מעטפת הגנה מלאה לבית, לעסק ולפרויקט — מתוכננת, מותקנת ומלווה על ידי צוות אחד שמתמחה במתח נמוך."
        breadcrumbs={[
          { name: "בית", path: "/" },
          { name: "שירותים", path: "/services" },
        ]}
      />
      <FieldStrip route="/services/" cols={2} band />
      {/* Answer block + orientation — the hub explains how the six services relate */}
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <h2 className="font-heading text-2xl font-bold text-primary">
            איך בוחרים את שירות האבטחה הנכון?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">
            מתחילים מהשאלה מה רוצים לדעת ומה רוצים למנוע: לראות מי מגיע ומה קרה — מצלמות אבטחה;
            להתריע כשמישהו נכנס כשלא צריך — מערכת אזעקה; לשלוט מי נכנס לבניין או למשרד — אינטרקום
            ובקרת כניסה. מתחת לכולן יושבת תשתית מתח נמוך, ובבנייה חדשה — ליווי שמתכנן הכול מראש.
            באפיון קצר בנכס נגיד בכנות מה נדרש ומה לא.
          </p>

          <h2 className="mt-12 font-heading text-2xl font-bold text-primary">
            איך השירותים משתלבים זה בזה
          </h2>
          <p className="mt-4 leading-relaxed text-slate-700">
            מערכת טובה מתוכננת כך שתוכל לגדול: המקליט של המצלמות עם מקום לנקודות נוספות, פאנל
            האינטרקום שמוכן לקורא כרטיסים, ולוח האזעקה שמתחבר למצלמות. כשמתכננים יחד — מצלמות,
            אזעקה, אינטרקום ובקרת כניסה על תשתית אחת — ההתקנה נקייה יותר והתפעול פשוט יותר: אפליקציה
            אחת, איש קשר אחד, ותיעוד אחד של כל הנקודות בנכס.
          </p>
          <p className="mt-4 leading-relaxed text-slate-700">
            בבנייה חדשה או בשיפוץ יסודי הסדר מתהפך: קודם מתכננים את כל התשתית על התוכניות, ורק אחר
            כך מתקינים. זה{" "}
            <Link href="/construction/" className="font-semibold text-secondary hover:underline">
              שירות הליווי בבנייה
            </Link>{" "}
            שלנו — ואיתו כדאי להתחיל לפני שהקירות נסגרים.
          </p>
        </Container>
      </section>

      {/* The confirmed warranty only (TRUST_FACTS, business-facts §D/§J) — no after-sales promise (§E 🔶) */}
      <ServicesGrid
        title="בחרו את השירות המתאים לכם"
        subtitle={`כל שירות כולל אפיון, תכנון, התקנה מקצועית ו${trustFactText("warranty")}.`}
      />

      {/* The hub links down to every location as well as every service (seo-geo-aeo-strategy §2) */}
      <section className="bg-white py-12 sm:py-16" aria-labelledby="hub-cities-title">
        <Container>
          <h2 id="hub-cities-title" className="font-heading text-xl font-bold text-primary">
            איפה אנחנו מתקינים
          </h2>
          {/* The same line as the service pages' city block; never a ב in front of coverageLine */}
          <p className="mt-2 text-sm text-slate-600">
            {SITE.coverageLine}. בין הערים שבהן אנחנו מתקינים:
          </p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {cities.map((city) => (
              <li key={city.slug}>
                <Link
                  href={`/service-areas/${city.slug}/`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-slate-50 px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                >
                  <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                  {city.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/service-areas/"
                className="inline-flex min-h-11 items-center rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-secondary ring-1 ring-slate-200 transition hover:ring-secondary"
              >
                לכל אזורי השירות
              </Link>
            </li>
          </ul>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd
        data={collectionPageJsonLd({
          name: "השירותים שלנו",
          description:
            "ששת השירותים של וויז'ן סקיוריטי — מצלמות אבטחה, אזעקה, אינטרקום, בקרת כניסה, תשתיות מתח נמוך וליווי פרויקטים בבנייה.",
          path: "/services",
          items: services.map((service) => ({
            name: service.title,
            // The flagship's own /services/ page canonicalises to /construction/, so the
            // list points at the canonical URL rather than the one excluded from the sitemap.
            path:
              service.slug === "construction-guidance"
                ? "/construction"
                : `/services/${service.slug}`,
          })),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "בית", path: "/" },
          { name: "שירותים", path: "/services" },
        ])}
      />
    </>
  );
}
