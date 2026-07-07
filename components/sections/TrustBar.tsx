import { Award, ShieldCheck, UserCheck, Wrench } from "lucide-react";
import { BRANDS } from "@/lib/site";
import { Container } from "@/components/ui/Container";

const pillars = [
  { icon: Award, text: "מעל 10 שנות ניסיון מ-2014" },
  { icon: Wrench, text: "צוות טכנאים מוסמך למתח נמוך" },
  { icon: UserCheck, text: "ליווי אישי בפיקוח בעל החברה" },
  { icon: ShieldCheck, text: "מותגים מובילים עם אחריות" },
];

export function TrustBar() {
  return (
    <section className="border-b border-slate-200 bg-white" aria-label="נתוני אמון">
      <Container className="py-8">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => (
            <li key={pillar.text} className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                <pillar.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium text-primary">{pillar.text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 border-t border-slate-100 pt-6">
          <p className="text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
            משווקים ומתקינים את מיטב המותגים בעולם
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {BRANDS.map((brand) => (
              <li
                key={brand}
                dir="ltr"
                className="font-heading text-lg font-bold tracking-tight text-slate-400"
              >
                {brand}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
