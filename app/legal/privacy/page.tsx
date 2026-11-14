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
  title: "מדיניות פרטיות",
  description: `מדיניות הפרטיות של ${SITE.name} — איזה מידע נאסף בטופס יצירת הקשר, למה הוא משמש, עוגיות ומדידה באתר, ואיך מבקשים לעיין במידע, לתקן אותו או למחוק אותו.`,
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
              מדיניות זו מסבירה כיצד {SITE.name} (&quot;אנחנו&quot;) אוספת את המידע הנמסר דרך אתר
              האינטרנט <strong dir="ltr">{SITE.url}</strong> ומשתמשת בו. השימוש באתר מהווה הסכמה
              למדיניות זו.
            </p>

            <h2>איזה מידע נאסף</h2>
            <p>אנחנו אוספים את המידע שאתם מוסרים ביוזמתכם דרך טופס יצירת הקשר:</p>
            <ul>
              <li>שם מלא</li>
              <li>מספר טלפון</li>
              <li>סוג השירות המבוקש</li>
              <li>תוכן ההודעה (אופציונלי)</li>
            </ul>
            {/* Where a lead goes (data-tracking-infrastructure.md §8): LeadForm posts to Web3Forms,
                which delivers it to SITE.email. Retention is that mailbox's — no period is set. */}
            <p>
              הפרטים שנשלחים בטופס עוברים בחיבור מאובטח דרך שירות הטפסים{" "}
              <span dir="ltr">Web3Forms</span> ומגיעים לתיבת הדואר{" "}
              <EmailOff>
                <a href={`mailto:${SITE.email}`} dir="ltr">
                  {SITE.email}
                </a>
              </EmailOff>
              , ונשמרים בה.
            </p>
            {/* GTM-KWGGH438, read 2026-11-14: on this hostname it runs Google Analytics 4 and nothing
                else (no ads tag, no other pixel). */}
            <p>
              בנוסף, נאסף מידע סטטיסטי על השימוש באתר (כגון דפים נצפים ולחיצות על כפתורים) באמצעות{" "}
              <span dir="ltr">Google Analytics</span>, שנטען דרך{" "}
              <span dir="ltr">Google Tag Manager</span> ונעזר בעוגיות, לצורכי שיפור השירות.
            </p>
            {/* GA4 property G-N8HTL9H943 has "user-provided data collection" with automatic detection
                switched on (its gtag config, read 2026-11-14), and Google's terms for that feature
                require this disclosure. It is the owner's GA4 setting (Admin → Data collection). If it
                is switched off, delete this paragraph and the «ובצורה מגובבת גם למדידה» clause under
                «מטרת השימוש» in the same commit; «רק» may then return there and in LeadForm. */}
            <p>
              ההגדרות של <span dir="ltr">Google Analytics</span> באתר מאפשרות לו לזהות פרטי קשר
              שהוזנו בטופס, כמו מספר הטלפון, ולקבל אותם בצורה מגובבת (<span dir="ltr">hashed</span>
              ), לצורכי מדידה.
            </p>

            <h2>מטרת השימוש</h2>
            {/* Names the measurement use the GA4 paragraph above discloses, so it never says «רק».
                LeadForm's consent line restates this paragraph and links here. */}
            <p>
              אנחנו משתמשים במידע שמסרתם בטופס ליצירת קשר בנוגע לפנייתכם, למתן הצעת מחיר ולמתן
              שירות, ובצורה מגובבת גם למדידה, כמתואר למעלה. איננו מוכרים או מעבירים את פרטיכם לצדדים
              שלישיים לצורכי שיווק.
            </p>

            <h2>אבטחת מידע</h2>
            <p>
              אנחנו נוקטים באמצעים סבירים כדי להגן על המידע מפני גישה, שימוש או חשיפה בלתי מורשים.
            </p>

            <h2>עוגיות (Cookies)</h2>
            {/* Cookies: Google Analytics. Browser storage: the live kit (public/assets/live.js). */}
            <p>
              האתר עושה שימוש בעוגיות ובאחסון המקומי של הדפדפן לצורך תפעול תקין ומדידה (
              <span dir="ltr">Google Analytics</span>). ניתן לחסום עוגיות ולמחוק מידע שמור דרך
              הגדרות הדפדפן.
            </p>

            <h2>זכויותיכם</h2>
            <p>
              אתם רשאים לפנות אלינו בכל עת בבקשה לעיין במידע שנאסף עליכם, לתקנו או למחקו, בכתובת{" "}
              <EmailOff>
                <a href={`mailto:${SITE.email}`} dir="ltr">
                  {SITE.email}
                </a>
              </EmailOff>
              .
            </p>

            <h2>יצירת קשר</h2>
            <p>
              בכל שאלה בנוגע למדיניות הפרטיות ניתן לפנות אלינו בטלפון{" "}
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
