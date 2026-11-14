import type { ReactNode } from "react";
import { Building2, HardHat, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

const points = [
  "תכנון תשתית המתח הנמוך בשלב הנכון — לפני יציקת הבטון",
  "מנהל פרויקטים אישי שמתאם ישירות מול הקבלן ומנהל העבודה",
  "חיסכון בשבירת קירות, כבלים גלויים ותיקוני 'טלאי' יקרים",
  "מעטפת אחת: מצלמות, אזעקה, תקשורת ובקרה — במפרט אחיד",
];

/** `figure` (CLAUDE.md §15): the shell-stage image, above the stage list. */
export function FlagshipSpotlight({ figure }: { figure?: ReactNode } = {}) {
  return (
    <section className="bg-primary py-16 text-white sm:py-20 lg:py-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-4 py-1.5 text-sm font-bold text-accent">
              <HardHat className="h-4 w-4" aria-hidden="true" />
              שירות הדגל שלנו
            </p>
            <h2 className="mt-5 font-heading text-3xl font-bold sm:text-4xl">
              ליווי פרויקטים ואבטחה בבנייה
            </h2>
            {/* No ₪ figure: no price or saving is confirmed (business-facts §E) */}
            <p className="mt-4 text-lg leading-relaxed text-slate-300">
              אבטחה טובה מתחילה בתכנון נכון — לא אחרי שהבטון כבר יצוק. יזמים, קבלנים ובעלי בתים
              שמתכננים את תשתית המתח הנמוך מראש נמנעים משבירת קירות ומעלויות כפולות בהמשך, ומקבלים
              מערכת שנבנתה נכון מההתחלה, בלי פתרונות 'טלאי'.
            </p>

            <ul className="mt-8 flex flex-col gap-4">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                  <span className="text-slate-200">{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-9">
              <ButtonLink href="/construction" variant="accent" size="lg">
                גלו את שיטת הליווי שלנו
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative rounded-card bg-gradient-to-br from-secondary/30 to-accent/10 p-8 ring-1 ring-white/10">
              {figure && <div className="mb-6">{figure}</div>}
              <div className="flex flex-col gap-5">
                {[
                  { icon: Building2, title: "שלב התכנון", text: "אפיון תשתית מול התוכניות והיזם" },
                  { icon: HardHat, title: "שלב הבנייה", text: "תיאום וחיווט מול מנהל העבודה" },
                  { icon: ShieldCheck, title: "המסירה", text: "התקנה, בדיקה, הדרכה ואחריות" },
                ].map((stage) => (
                  <div
                    key={stage.title}
                    className="flex items-center gap-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                      <stage.icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-heading font-bold text-white">{stage.title}</p>
                      <p className="text-sm text-slate-300">{stage.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
