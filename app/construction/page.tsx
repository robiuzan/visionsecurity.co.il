import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Building2,
  HardHat,
  Phone,
  ShieldCheck,
  TriangleAlert,
  UserCog,
  Wallet,
  Wrench,
} from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { getServiceBySlug } from "@/data/services";
import { SITE, TEL_HREF } from "@/lib/site";
import { breadcrumbJsonLd, faqPageJsonLd, serviceJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { TrustStrip } from "@/components/ui/TrustStrip";
import { PageHeader } from "@/components/sections/PageHeader";
import {
  AtAGlance,
  CostAndChecklist,
  RelatedReading,
  RelatedServices,
  ServiceCities,
} from "@/components/sections/ServiceBuyerBlocks";
import { Figure } from "@/components/images/Figure";
import { imageFor, leadSlotOf } from "@/lib/images";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "ליווי פרויקטים ואבטחה בבנייה",
  // The flagship's description lives with its data (data/services.ts `metaDescription`).
  description:
    getServiceBySlug("construction-guidance")?.metaDescription ??
    "מנהל פרויקטים אישי שמלווה יזמים, קבלנים ובונים פרטיים מהתכנון והשלד ועד המסירה. תכנון תשתית מתח נמוך בזמן הנכון — בלי שבירות קירות ובלי פתרונות 'טלאי' יקרים.",
  path: "/construction",
});

const audience = [
  { icon: Building2, title: "יזמים", text: "תשתית אבטחה מתוכננת שמעלה את ערך הפרויקט." },
  { icon: HardHat, title: "קבלנים", text: "מתאמים את העבודה לפי לוח הזמנים של הבנייה." },
  { icon: UserCog, title: "מנהלי עבודה", text: "מפרט ברור ואיש קשר אחד לאורך כל הדרך." },
  { icon: Wrench, title: "בונים פרטיים", text: "בית חכם ומוגן שנבנה נכון מההתחלה." },
];

const benefits = [
  {
    icon: Wallet,
    title: "חיסכון אמיתי",
    text: "בלי שבירת קירות, בלי חיווט גלוי ובלי עלויות כפולות בהמשך.",
  },
  {
    icon: ShieldCheck,
    title: "מפרט אחיד",
    text: "מצלמות, אזעקה, תקשורת ובקרה — מתוכננים יחד, לא בטלאים.",
  },
  {
    icon: UserCog,
    title: "מנהל פרויקט צמוד",
    text: "איש קשר אחד שמתאם מול היזם, הקבלן ומנהל העבודה.",
  },
];

export default function ConstructionPage() {
  const service = getServiceBySlug("construction-guidance");
  if (!service) {
    notFound();
  }

  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "ליווי בבנייה", path: "/construction" },
  ];

  // Page images (CLAUDE.md §15). People-free here: the subtitle names a project manager (D19).
  const route = "/construction/";
  const main = imageFor(route, "main");
  const pair1 = imageFor(route, "pair-1");
  const pair2 = imageFor(route, "pair-2");
  const detail = imageFor(route, "detail");
  const work = imageFor(route, "work");
  const lead = leadSlotOf(route, ["main", "pair-1", "pair-2", "detail", "work"]);

  return (
    <>
      <PageHeader
        title="ליווי פרויקטים ואבטחה בבנייה"
        subtitle="שירות הדגל שלנו: מנהל פרויקטים אישי שמלווה אתכם מהתכנון והשלד ועד המסירה — כדי שהאבטחה תיבנה נכון מהיסודות."
        breadcrumbs={breadcrumbs}
        media={main && <Figure image={main} priority={lead === "main"} tone="dark" />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={TEL_HREF} data-cta="construction-call" variant="accent" size="lg">
            <Phone className="h-5 w-5" aria-hidden="true" />
            חייגו עכשיו: <span dir="ltr">{SITE.phone}</span>
          </ButtonLink>
          <ButtonLink href="#lead-form" variant="light" size="lg">
            לתיאום שיחת תכנון
          </ButtonLink>
        </div>
        {/* People-free page (§15 D19), so the owner line may stay */}
        <TrustStrip
          keys={["emergency", "warranty", "insured", "survey", "supervision"]}
          className="mt-6"
        />
      </PageHeader>

      {/* Answer block (content-standards.md §5) + scope — this page is the canonical owner
          of the flagship term, so the extractable answer lives here. */}
      <section className="bg-white pt-16 sm:pt-20">
        <Container className="max-w-3xl">
          <h2 className="font-heading text-2xl font-bold text-primary">{service.answerQuestion}</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">{service.answer}</p>
          <AtAGlance service={service} className="mt-6 bg-slate-50" />
          <h2 className="mt-12 font-heading text-2xl font-bold text-primary">איך זה עובד בפועל</h2>
          <p className="mt-4 leading-relaxed text-slate-700">{service.scope}</p>
          <h2 className="mt-12 font-heading text-2xl font-bold text-primary">מתי זה נכון לכם</h2>
          <ul className="mt-5 flex flex-col gap-3">
            {service.whenYouNeedIt.map((item) => (
              <li key={item} className="flex items-start gap-3 text-slate-700">
                <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Problem / solution */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="grid gap-8 lg:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-card border border-red-100 bg-red-50/60 p-8">
                {pair1 && <Figure image={pair1} priority={lead === "pair-1"} className="mb-6" />}
                <div className="flex items-center gap-2 text-red-700">
                  <TriangleAlert className="h-6 w-6" aria-hidden="true" />
                  <h2 className="font-heading text-xl font-bold">הבעיה: אבטחה בדיעבד</h2>
                </div>
                <p className="mt-4 leading-relaxed text-slate-700">
                  כשמתקינים מצלמות ותשתית אחרי שהבנייה הסתיימה, צריך לשבור קירות, למתוח כבלים גלויים
                  ולהתפשר על מיקומים. התוצאה — עבודה יקרה, לא אסתטית, ופתרונות 'טלאי' שמעולם לא
                  תוכננו כמו שצריך.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="h-full rounded-card border border-emerald-100 bg-emerald-50/60 p-8">
                {pair2 && <Figure image={pair2} priority={lead === "pair-2"} className="mb-6" />}
                <div className="flex items-center gap-2 text-emerald-700">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                  <h2 className="font-heading text-xl font-bold">הפתרון: תכנון מראש</h2>
                </div>
                <p className="mt-4 leading-relaxed text-slate-700">
                  אנחנו נכנסים כבר בשלב התכנון או השלד, מתכננים את התשתית מול התוכניות ומתאמים מול
                  הקבלן בזמן אמת. הכול מוסתר בקירות, מדויק ומוכן — עם אפשרות פשוטה להרחיב בעתיד.
                </p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Audience */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
              למי מיועד השירות
            </h2>
            <p className="mt-3 text-slate-600">
              כל מי שבונה — ורוצה שהאבטחה תעבוד חלק כבר מהיום הראשון.
            </p>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {audience.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="flex h-full flex-col items-center rounded-card bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-accent">
                    <item.icon className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-primary">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Process */}
      {service.process && (
        <section className="bg-white py-16 sm:py-20">
          <Container className="max-w-3xl">
            <Reveal className="text-center">
              <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
                שלבי הליווי
              </h2>
              <p className="mt-3 text-slate-600">מהפגישה הראשונה ועד מסירת המערכת.</p>
            </Reveal>
            <ol className="mt-10 flex flex-col gap-5">
              {service.process.map((step, index) => (
                <Reveal
                  as="li"
                  key={step}
                  delay={index * 0.04}
                  className="flex items-start gap-4 rounded-card bg-slate-50 p-5 ring-1 ring-slate-100"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-heading font-bold text-accent">
                    {index + 1}
                  </span>
                  <span className="pt-1.5 font-medium text-slate-700">{step}</span>
                </Reveal>
              ))}
            </ol>
            {detail && <Figure image={detail} priority={lead === "detail"} className="mt-10" />}
          </Container>
        </section>
      )}

      {/* Benefits */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {benefits.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="h-full rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                    <item.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-primary">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          {work && (
            <Figure image={work} priority={lead === "work"} className="mx-auto mt-10 max-w-3xl" />
          )}
        </Container>
      </section>

      {/* Cost model (no price until business-facts §E1), the buyer's checklist, related reading,
          then every sibling service and every city page — the flagship's canonical page owns
          those edges, not its /services/ twin */}
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <CostAndChecklist service={service} />
          <RelatedReading service={service} className="mt-12 border-t border-slate-200 pt-8" />
          <RelatedServices service={service} className="mt-10 border-t border-slate-200 pt-8" />
          <ServiceCities className="mt-10 border-t border-slate-200 pt-8" />
        </Container>
      </section>

      <FaqAccordion items={service.faqs} title="שאלות נפוצות על ליווי בבנייה" />

      <LeadCaptureSection />

      {/* This page is the canonical owner of the flagship term, so its Service
          node carries THIS URL, not the /services/ one (docs/keyword-map.md §7). */}
      <JsonLd data={serviceJsonLd(service, { url: `${SITE.url}/construction/` })} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={faqPageJsonLd(service.faqs)} />
    </>
  );
}
