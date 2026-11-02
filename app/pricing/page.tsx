import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Phone, XCircle } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { services } from "@/data/services";
import { SITE, TEL_HREF } from "@/lib/site";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/structured-data";
import type { ServiceFaq } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { Figure } from "@/components/images/Figure";
import { imageFor, leadSlotOf } from "@/lib/images";
import { PageHeader } from "@/components/sections/PageHeader";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

/**
 * Cost explainer (growth-plan §3.1). Targets the "כמה עולה" query class with
 * what DRIVES cost, honestly, without a price list.
 *
 * TODO(confirm): price ranges per service are gated on the owner
 * (docs/business-facts.md §E). When confirmed, add a "טווחים" block per
 * service below — never before.
 */
export const metadata: Metadata = buildMetadata({
  title: "כמה עולה מערכת אבטחה — מה קובע את המחיר",
  description:
    "כמה עולה מערכת מצלמות, אזעקה, אינטרקום או בקרת כניסה? מה באמת קובע את המחיר בכל שירות, איך נראית הצעה שקופה, ומה בדרך כלל לא כלול. חייגו 055-6601006.",
  path: "/pricing",
});

const breadcrumbs = [
  { name: "בית", path: "/" },
  { name: "מחירים", path: "/pricing" },
];

/** What moves the price in each service — generic, verifiable drivers only. */
const drivers: Record<string, string[]> = {
  cctv: [
    "מספר המצלמות — לפי נקודות מעבר, לא לפי שטח",
    "סוג הציוד: IP או HD, ראיית לילה ועמידות לחוץ",
    "חיווט: תשתית קיימת מול מסלולים חדשים בקירות סגורים",
    "נפח האחסון ומשך השמירה הרצוי",
  ],
  "alarm-systems": [
    "מספר הגלאים וסוגם — תנועה, מגנטים, שבירת זכוכית, חוץ",
    "חוטי או אלחוטי, לפי המבנה ושלב הבנייה",
    "חלוקה לאזורים ודריכה חלקית",
    "חיבור למוקד — שירות נפרד, מתומחר בנפרד",
  ],
  intercom: [
    "בית פרטי או בניין — ומספר הדירות",
    "אודיו, וידאו או מערכת IP עם מענה מהנייד",
    "האם אפשר לנצל את החיווט הקיים בבניין",
    "חיבור למנעול חשמלי ולשער",
  ],
  "access-control": [
    "מספר הדלתות הנשלטות",
    "אמצעי הזיהוי: צמיד, כרטיס, קוד או אפליקציה",
    "סוג המנעול ומצב הדלת הקיימת",
    "מספר המשתמשים ודרישות התיעוד",
  ],
  infrastructure: [
    "מספר הנקודות ואורך המסלולים",
    "בנייה חדשה (צנרת פתוחה) מול נכס קיים",
    "ארון תקשורת — גודל וציוד",
    "תיאום מול חשמלאי וקבלן",
  ],
  "construction-guidance": [
    "היקף הפרויקט — בית אחד, בניין או כמה בניינים",
    "מספר הנקודות במפרט האחיד",
    "שלב הכניסה: תוכניות, שלד או גמר",
    "היקף הציוד שמותקן לקראת המסירה",
  ],
};

const notIncluded = [
  "עבודות בנייה, גבס וצבע — תיקוני גמר אחרי חריצה בנכס קיים",
  "תשתית חשמל ולוח חשמל — מבוצעים על ידי חשמלאי מוסמך, בתיאום איתנו",
  "שירותי מוקד אבטחה — חוזה נפרד מול ספק המוקד",
  "החלפת דלתות, משקופים ושערים כשהקיימים לא מתאימים למנעול חשמלי",
  "מנוי אינטרנט או ענן לצפייה מרחוק, היכן שנדרש",
];

const faqs: ServiceFaq[] = [
  {
    question: "למה אין מחירון באתר?",
    answer:
      'כי "מערכת מצלמות" יכולה להיות שתי מצלמות על כניסה, או שמונה על מגרש שלם עם חיווט חדש. מחירון היה מטעה בשני הכיוונים. במקום זה אנחנו מפרטים כאן מה קובע את המחיר — ונותנים הצעה מדויקת אחרי אפיון בנכס.',
  },
  {
    question: "אפשר לקבל הערכת מחיר בטלפון?",
    answer:
      "אפשר לקבל כיוון — סדר גודל לפי מה שאתם מתארים. מספר מדויק רק אחרי שראינו את הנכס או תוכנית, כי החיווט והמיקומים הם מה שמזיז את המחיר, ואותם אי אפשר לנחש בטלפון.",
  },
  {
    question: "מה כדאי להכין לפני האפיון?",
    answer:
      "לדעת מה מטריד אתכם (לא לדעת? לא להתריע? מי נכנס?), איפה הנקודות שחשוב לכם לראות, האם יש תשתית או מערכת קיימת, ואם זה בניין — מי מטעם הוועד מחליט. אם יש תוכניות, עוד יותר טוב.",
  },
  {
    question: "אפשר להתקין בשלבים?",
    answer:
      "כן, ולעיתים זה נכון: מתחילים מהנקודות הקריטיות ומרחיבים בהמשך. חשוב רק לתכנן את התשתית והמקליט מראש עם מקום לגדול, כדי שהשלב השני לא ידרוש לפתוח קירות שוב.",
  },
  {
    question: "ההצעה כוללת הכול, או שיש הפתעות?",
    answer:
      "ההצעה מפרטת כל נקודה, את הציוד, את העבודה, ומה לא כלול — בדיוק הרשימה שמופיעה בעמוד הזה. מה שלא כתוב בהצעה, לא יופיע בחשבון.",
  },
];

export default function PricingPage() {
  // Page images (CLAUDE.md §15). No price, quote or document in either frame.
  const survey = imageFor("/pricing/", "survey");
  const layers = imageFor("/pricing/", "layers");
  const lead = leadSlotOf("/pricing/", ["survey", "layers"]);

  return (
    <>
      <PageHeader
        title="כמה עולה מערכת אבטחה לבית או לעסק?"
        subtitle="אין מחיר אחד — אבל יש תשובה ברורה למה קובע אותו. כאן היא כתובה, שירות אחרי שירות."
        breadcrumbs={breadcrumbs}
        media={survey && <Figure image={survey} priority={lead === "survey"} tone="dark" />}
      >
        <ButtonLink href={TEL_HREF} data-cta="pricing-call" variant="accent" size="lg">
          <Phone className="h-5 w-5" aria-hidden="true" />
          לקבלת הצעה אחרי אפיון: <span dir="ltr">{SITE.phone}</span>
        </ButtonLink>
      </PageHeader>

      {/* Answer block (content-standards.md §5) */}
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <h2 className="font-heading text-2xl font-bold text-primary">מה קובע את המחיר?</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">
            המחיר של מערכת אבטחה נקבע מארבעה דברים: כמות הנקודות (מצלמות, גלאים, דלתות), סוג הציוד
            שמתאים לכל נקודה, כמה חיווט נדרש — תשתית קיימת מול מסלולים חדשים בקירות — ומורכבות
            ההתקנה במבנה. לכן הצעה רצינית מגיעה אחרי אפיון בנכס, מפורטת לפי נקודות, ומציינת מה כלול
            ומה לא.
          </p>
          <p className="mt-4 leading-relaxed text-slate-600">
            למי שרוצה להבין לעומק את הגורמים במצלמות —{" "}
            <Link
              href="/guides/what-affects-security-camera-cost/"
              className="font-semibold text-secondary hover:underline"
            >
              המדריך המלא: מה משפיע על המחיר של מערכת מצלמות
            </Link>
            .
          </p>
        </Container>
      </section>

      {/* Drivers per service */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <Container>
          <h2 className="text-center font-heading text-3xl font-bold text-primary sm:text-4xl">
            מה מזיז את המחיר בכל שירות
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
            אותם ארבעה גורמים, בתרגום לכל שירות. זה מה שנשאל אתכם באפיון.
          </p>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.slug}
                className="flex h-full flex-col rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-accent">
                    <ServiceIcon name={service.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="font-heading text-lg font-bold text-primary">{service.title}</h3>
                </div>
                <ul className="mt-4 flex flex-1 flex-col gap-2">
                  {(drivers[service.slug] ?? []).map((driver) => (
                    <li key={driver} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                        aria-hidden="true"
                      />
                      <span>{driver}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={service.flagship ? "/construction/" : `/services/${service.slug}/`}
                  className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline"
                >
                  לעמוד השירות
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* How a quote reads + what is not included */}
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <h2 className="font-heading text-2xl font-bold text-primary">איך נראית הצעת מחיר שלנו</h2>
          <p className="mt-4 leading-relaxed text-slate-700">
            אחרי האפיון תקבלו הצעה שמפרטת כל נקודה בנפרד — סוג הציוד, מיקום ומה היא מכסה — עם המקליט
            ונפח האחסון, העבודה והחיווט כסעיף נפרד, ורשימה מפורשת של מה לא כלול. כך אפשר להשוות,
            לשאול ולהחליט איפה להשקיע. מה שלא כתוב בהצעה לא מופיע בחשבון.
          </p>
          {layers && <Figure image={layers} priority={lead === "layers"} className="mt-8" />}

          <h2 className="mt-12 font-heading text-2xl font-bold text-primary">
            מה בדרך כלל לא כלול
          </h2>
          <ul className="mt-5 flex flex-col gap-3">
            {notIncluded.map((item) => (
              <li key={item} className="flex items-start gap-3 text-slate-700">
                <XCircle className="mt-1 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-slate-500">
            כל אחד מאלה מתואם בנפרד כשנדרש — ונאמר מראש, לא בדיעבד.
          </p>
        </Container>
      </section>

      <FaqAccordion items={faqs} title="שאלות על מחירים" />

      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={faqPageJsonLd(faqs)} />
    </>
  );
}
