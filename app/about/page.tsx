import type { Metadata } from "next";
import { BadgeCheck, GraduationCap, Handshake, UserCheck, Wallet } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";
import { Figure } from "@/components/images/Figure";
import { imageFor, leadSlotOf } from "@/lib/images";
import imagesNote from "@/content/images/notice.json";

export const metadata: Metadata = buildMetadata({
  // The layout title template already appends "| וויז'ן סקיוריטי"; naming the
  // brand here too produced a doubled suffix. Asserted against in CI.
  title: "אודות",
  description: `${SITE.name} הוקמה ב־${SITE.founded} מתוך אמונה שאבטחה טובה מתחילה בתכנון נכון. טכנאים ומתקינים למתח נמוך, בפיקוח אישי של בעל החברה, הנדסת ערך ומחיר הוגן.`,
  path: "/about",
});

const values = [
  {
    icon: Handshake,
    title: "אמינות ושקיפות",
    text: "מחיר ברור מראש, בלי אותיות קטנות ובלי הפתעות.",
  },
  { icon: UserCheck, title: "ליווי אישי", text: "איש קשר אחד שמלווה אתכם לאורך כל הדרך." },
  {
    icon: GraduationCap,
    title: "מקצועיות מתח נמוך",
    text: "טכנאים ומתקינים שמתמחים במערכות מתח נמוך.",
  },
  { icon: Wallet, title: "מחיר הוגן", text: "משלמים רק על מה שצריך — הנדסת ערך אמיתית." },
];

const stats = [
  { value: String(SITE.founded), label: "שנת הקמה" },
  { value: "+10", label: "שנות ניסיון" },
];

export default function AboutPage() {
  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "אודות", path: "/about" },
  ];

  // Page images (CLAUDE.md §15). The note sits under the team figure, exactly when it renders.
  const team = imageFor("/about/", "team");
  const story = imageFor("/about/", "story");
  const work = imageFor("/about/", "work");
  const lead = leadSlotOf("/about/", ["team", "story", "work"]);

  return (
    <>
      <PageHeader
        title="הסיפור שלנו"
        subtitle="אבטחה טובה מתחילה בתכנון נכון — לא אחרי שהבטון כבר יצוק."
        breadcrumbs={breadcrumbs}
      />

      {team && (
        <section className="bg-white pt-16 sm:pt-20">
          <Container className="max-w-3xl">
            <Figure image={team} priority={lead === "team"} />
            {team.people.length > 0 && (
              <p data-images-notice="about" className="mt-3 text-sm leading-relaxed text-slate-500">
                {imagesNote.about}
              </p>
            )}
          </Container>
        </section>
      )}

      {/* Story */}
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <Reveal>
            <div className="flex flex-col gap-5 text-lg leading-relaxed text-slate-700">
              <p>
                <strong className="text-primary">{SITE.name}</strong> הוקמה בשנת {SITE.founded} מתוך
                אמונה פשוטה: אבטחה טובה מתחילה בתכנון נכון. במקום להתקין מערכות בדיעבד, אנחנו מלווים
                את הלקוח באופן אישי כבר משלב התכנון והבנייה, בצמוד ליזם ולמנהל העבודה בשטח, באמצעות
                מנהל פרויקטים מטעמנו.
              </p>
              {story && <Figure image={story} priority={lead === "story"} />}
              {/* "We install" only — never "dealer", "authorised" or a superlative (business-facts §D) */}
              <p>
                אנחנו מתקינים ציוד של יצרנים מוכרים בתחום. ההתקנות מתבצעות בידי טכנאים ומתקינים למתח
                נמוך, בפיקוח וניהול אישי של בעל החברה.
              </p>
              <p>
                אנחנו מתמחים במתן פתרונות טכנולוגיים המותאמים אישית לכל לקוח, ומתכננים לכל נכס את מה
                שהוא באמת צריך — בלי ציוד מיותר ובמחיר הוגן. המטרה שלנו אחת: שתישנו בשקט.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Stats */}
      <section className="bg-primary py-14 text-white">
        <Container>
          <dl className="mx-auto grid max-w-xl grid-cols-2 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block font-heading text-4xl font-extrabold text-accent">
                    {stat.value}
                  </span>
                  <span className="mt-1 block text-sm text-slate-300">{stat.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Values */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
              הערכים שמנחים אותנו
            </h2>
            <p className="mt-3 text-slate-600">מה שהופך אותנו לשותפים ולא רק לספקים.</p>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.05}>
                <div className="flex h-full flex-col rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                    <value.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-primary">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{value.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {work && (
            <Figure image={work} priority={lead === "work"} className="mx-auto mt-12 max-w-3xl" />
          )}

          <Reveal className="mx-auto mt-12 max-w-3xl rounded-card border border-slate-200 bg-white p-8 text-center">
            <BadgeCheck className="mx-auto h-10 w-10 text-secondary" aria-hidden="true" />
            <p className="mt-3 text-slate-700">
              בסיום העבודה בודקים הכול יחד איתכם ומלמדים אתכם להשתמש במערכת.
            </p>
          </Reveal>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
