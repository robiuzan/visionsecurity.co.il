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
  title: "הצהרת נגישות",
  // Restates the conformance claim under «תקן הנגישות» below — change the two together.
  description: `הצהרת הנגישות של ${SITE.name} — רמת ההתאמה של האתר (AA לפי WCAG 2.0 ות״י 5568), אמצעי הנגישות שבו ודרכי הפנייה אלינו בבעיית נגישות: ${SITE.phone}.`,
  path: "/legal/accessibility",
});

export default function AccessibilityPage() {
  return (
    <>
      <PageHeader
        title="הצהרת נגישות"
        subtitle="אנחנו מחויבים להנגיש את האתר לכלל המשתמשים, לרבות אנשים עם מוגבלות."
        breadcrumbs={[
          { name: "בית", path: "/" },
          { name: "הצהרת נגישות", path: "/legal/accessibility" },
        ]}
      />
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <Prose>
            <h2>מחויבות לנגישות</h2>
            <p>
              ב{SITE.name} אנו רואים חשיבות רבה במתן שירות שוויוני לכלל הלקוחות, ופועלים כדי שאתר
              האינטרנט שלנו יהיה נגיש לאנשים עם מוגבלות.
            </p>

            <h2>תקן הנגישות</h2>
            <p>
              האתר נבנה בהתאם לתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), ועומד
              ברמת התאמה <strong>AA</strong> על פי הנחיות <strong>WCAG 2.0</strong> ובהתאם לתקן
              הישראלי <strong>ת״י 5568</strong>.
            </p>

            <h2>אמצעי הנגישות באתר</h2>
            <ul>
              <li>מבנה סמנטי תקין וניווט באמצעות מקלדת</li>
              <li>ניגודיות צבעים תקינה וטקסט קריא</li>
              <li>תיאורי טקסט חלופיים לרכיבים משמעותיים</li>
              <li>התאמה לקוראי מסך ולכיווניות מימין לשמאל (RTL)</li>
              <li>כיבוד העדפת המשתמש להפחתת אנימציות</li>
            </ul>

            <h2>דרכי פנייה בנושא נגישות</h2>
            <p>נתקלתם בבעיית נגישות או יש לכם הצעה לשיפור? נשמח שתפנו אלינו ונטפל בכך בהקדם:</p>
            <ul>
              <li>
                טלפון:{" "}
                <a href={TEL_HREF} data-cta="legal-call" dir="ltr">
                  {SITE.phone}
                </a>
              </li>
              <li>
                דוא״ל:{" "}
                <EmailOff>
                  <a href={`mailto:${SITE.email}`} dir="ltr">
                    {SITE.email}
                  </a>
                </EmailOff>
              </li>
            </ul>

            <h2>עדכון ההצהרה</h2>
            <p>
              הצהרת נגישות זו עודכנה לאחרונה בשנת 2026, ואנו ממשיכים לשפר את נגישות האתר באופן שוטף.
            </p>
          </Prose>
        </Container>
      </section>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "בית", path: "/" },
          { name: "הצהרת נגישות", path: "/legal/accessibility" },
        ])}
      />
    </>
  );
}
