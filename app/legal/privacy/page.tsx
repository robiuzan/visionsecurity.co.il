import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { EmailOff } from "@/components/ui/EmailOff";
import { Prose } from "@/components/ui/Prose";
import { PageHeader } from "@/components/sections/PageHeader";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = buildMetadata({
  title: "מדיניות פרטיות",
  description:
    "מדיניות הפרטיות של וויז'ן סקיוריטי — איזה מידע נאסף, כיצד נעשה בו שימוש וזכויותיכם.",
  path: "/legal/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="מדיניות פרטיות"
        subtitle="אנחנו מכבדים את הפרטיות שלכם ושומרים על המידע שאתם מוסרים לנו."
        breadcrumbs={[
          { name: "בית", path: "/" },
          { name: "מדיניות פרטיות", path: "/legal/privacy" },
        ]}
      />
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <Prose>
            <h2>כללי</h2>
            <p>
              מדיניות זו מסבירה כיצד {SITE.name} (&quot;אנחנו&quot;) אוספת ומשתמשת במידע הנמסר דרך
              אתר האינטרנט <strong>{SITE.url}</strong>. השימוש באתר מהווה הסכמה למדיניות זו.
            </p>

            <h2>איזה מידע נאסף</h2>
            <p>אנחנו אוספים רק את המידע שאתם מוסרים ביוזמתכם דרך טופס יצירת הקשר:</p>
            <ul>
              <li>שם מלא</li>
              <li>מספר טלפון</li>
              <li>סוג השירות המבוקש</li>
              <li>תוכן ההודעה (אופציונלי)</li>
            </ul>
            <p>
              בנוסף, ייתכן שייאסף מידע סטטיסטי אנונימי על השימוש באתר (כגון דפים נצפים) לצורכי שיפור
              השירות.
            </p>

            <h2>מטרת השימוש</h2>
            <p>
              המידע משמש אך ורק ליצירת קשר בנוגע לפנייתכם, למתן הצעת מחיר ולמתן שירות. איננו מוכרים
              או מעבירים את פרטיכם לצדדים שלישיים לצורכי שיווק.
            </p>

            <h2>אבטחת מידע</h2>
            <p>
              אנחנו נוקטים באמצעים סבירים כדי להגן על המידע מפני גישה, שימוש או חשיפה בלתי מורשים.
            </p>

            <h2>עוגיות (Cookies)</h2>
            <p>
              האתר עשוי לעשות שימוש בעוגיות בסיסיות לצורך תפעול תקין ומדידה. ניתן לחסום עוגיות דרך
              הגדרות הדפדפן.
            </p>

            <h2>זכויותיכם</h2>
            <p>
              אתם רשאים לפנות אלינו בכל עת בבקשה לעיין במידע שנאסף עליכם, לתקנו או למחקו, בכתובת{" "}
              <EmailOff>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </EmailOff>
              .
            </p>

            <h2>יצירת קשר</h2>
            <p>
              בכל שאלה בנוגע למדיניות הפרטיות ניתן לפנות אלינו בטלפון{" "}
              <a href={`tel:${SITE.phoneDigits}`}>{SITE.phone}</a> או במייל{" "}
              <EmailOff>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </EmailOff>
              .
            </p>
          </Prose>
        </Container>
      </section>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "בית", path: "/" },
          { name: "מדיניות פרטיות", path: "/legal/privacy" },
        ])}
      />
    </>
  );
}
