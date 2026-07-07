import type { Metadata } from "next";
import { Building, Home, HardHat, Store } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/sections/PageHeader";
import { BeforeAfterSlider } from "@/components/sections/BeforeAfterSlider";
import { LeadCaptureSection } from "@/components/sections/LeadCaptureSection";

export const metadata: Metadata = buildMetadata({
  title: "פרויקטים וגלריה",
  description:
    "פרויקטים נבחרים של וויז'ן סקיוריטי — בתים פרטיים, עסקים ואתרי בנייה. חיווט נקי, תשתית מסודרת ומערכות אבטחה שמתוכננות מהיסודות.",
  path: "/projects",
});

// TODO(client): replace gradient placeholders with real project photos.
const categories = [
  {
    icon: Home,
    title: "בתים פרטיים",
    text: "מצלמות, אזעקה ואינטרקום עם חיווט מוסתר ואסתטי.",
    gradient: "from-secondary to-primary",
  },
  {
    icon: Store,
    title: "עסקים וחנויות",
    text: "מעקב, בקרת כניסה ומניעת אובדן — עם צפייה מהנייד.",
    gradient: "from-primary to-[#07182b]",
  },
  {
    icon: HardHat,
    title: "אתרי בנייה",
    text: "תשתית מתח נמוך שתוכננה בשלב השלד, בתיאום עם הקבלן.",
    gradient: "from-accent/70 to-secondary",
  },
  {
    icon: Building,
    title: "בנייני מגורים",
    text: "אינטרקום וידאו ובקרת כניסה לכניסות ולדיירים.",
    gradient: "from-[#123a5e] to-primary",
  },
];

export default function ProjectsPage() {
  const breadcrumbs = [
    { name: "בית", path: "/" },
    { name: "פרויקטים", path: "/projects" },
  ];

  return (
    <>
      <PageHeader
        title="פרויקטים שאנחנו גאים בהם"
        subtitle="מבתים פרטיים ועסקים ועד אתרי בנייה גדולים — עבודה נקייה, מסודרת ומדויקת."
        breadcrumbs={breadcrumbs}
      />

      {/* Category gallery */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {categories.map((category, index) => (
              <Reveal key={category.title} delay={index * 0.05}>
                <article className="overflow-hidden rounded-card ring-1 ring-slate-200">
                  <div
                    className={`relative flex aspect-[16/9] items-end bg-gradient-to-br ${category.gradient} p-6`}
                  >
                    <category.icon
                      className="absolute end-6 top-6 h-16 w-16 text-white/30"
                      aria-hidden="true"
                    />
                    <h2 className="font-heading text-2xl font-bold text-white">{category.title}</h2>
                  </div>
                  <p className="bg-white p-5 text-sm leading-relaxed text-slate-600">
                    {category.text}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Before / after */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <Container className="max-w-3xl">
          <Reveal className="text-center">
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
              ההבדל שבתכנון מראש
            </h2>
            <p className="mt-3 text-slate-600">
              תשתית שמתוכננת בשלב הבנייה נעלמת בתוך הקירות — במקום חיווט גלוי בדיעבד.
            </p>
          </Reveal>
          <div className="mt-8">
            <BeforeAfterSlider
              beforeLabel="בלי תכנון: חיווט גלוי"
              afterLabel="עם ליווי: תשתית נקייה ומוסתרת"
            />
          </div>
        </Container>
      </section>

      <LeadCaptureSection />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
