import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { SITE, TEL_HREF } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { EmailOff } from "@/components/ui/EmailOff";
import { Prose } from "@/components/ui/Prose";
import { PageHeader } from "@/components/sections/PageHeader";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = buildMetadata({
  title: "תקנון ותנאי שימוש",
  description: "תנאי השימוש באתר וויז'ן סקיוריטי.",
  path: "/legal/terms",
  noindex: true,
});

export default function TermsPage() {
  return (
    <>
      <PageHeader
        title="תקנון ותנאי שימוש"
        subtitle="תנאי השימוש באתר האינטרנט של וויז'ן סקיוריטי."
        breadcrumbs={[
          { name: "בית", path: "/" },
          { name: "תקנון", path: "/legal/terms" },
        ]}
      />
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <Prose>
            <h2>כללי</h2>
            <p>
              השימוש באתר <strong dir="ltr">{SITE.url}</strong> (&quot;האתר&quot;) של {SITE.name}{" "}
              כפוף לתנאים המפורטים להלן. הגלישה באתר מהווה הסכמה לתנאים אלה.
            </p>

            <h2>תוכן האתר</h2>
            <p>
              המידע באתר מוצג לצורכי מידע כללי בלבד ואינו מהווה התחייבות או הצעה מחייבת. מפרטים,
              מחירים וזמינות שירותים עשויים להשתנות ויסוכמו סופית ישירות מול הלקוח.
            </p>

            <h2>קניין רוחני</h2>
            {/* BRANDS (lib/site.ts) are the manufacturers' marks, not ours (business-facts §D) */}
            <p>
              כל הזכויות בתכנים ובעיצוב האתר שמורות ל{SITE.name}. שמות היצרנים והמותגים המוזכרים
              באתר הם סימני מסחר של בעליהם. אין להעתיק, לשכפל או לעשות שימוש מסחרי בתכנים ללא אישור
              בכתב.
            </p>

            <h2>הגבלת אחריות</h2>
            <p>
              אנו עושים מאמץ לשמור על מידע מדויק ומעודכן, אך איננו אחראים לכל נזק ישיר או עקיף
              שייגרם משימוש באתר או מהסתמכות על תכניו.
            </p>

            <h2>יצירת קשר</h2>
            <p>
              בכל שאלה ניתן לפנות אלינו בטלפון{" "}
              <a href={TEL_HREF} data-cta="legal-call" dir="ltr">
                {SITE.phone}
              </a>{" "}
              או במייל{" "}
              <EmailOff>
                <a href={`mailto:${SITE.email}`} dir="ltr">
                  {SITE.email}
                </a>
              </EmailOff>
              .
            </p>

            <h2>דין וסמכות שיפוט</h2>
            <p>על תנאים אלה יחולו דיני מדינת ישראל.</p>
          </Prose>
        </Container>
      </section>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "בית", path: "/" },
          { name: "תקנון", path: "/legal/terms" },
        ])}
      />
    </>
  );
}
