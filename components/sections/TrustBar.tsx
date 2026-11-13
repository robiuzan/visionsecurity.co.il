import {
  Award,
  ClipboardCheck,
  ShieldCheck,
  Siren,
  Umbrella,
  UserCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { BRANDS, TRUST_FACTS, type TrustFactKey } from "@/lib/site";
import { Container } from "@/components/ui/Container";

/** One icon per confirmed fact in TRUST_FACTS (lib/site.ts) — the text is never typed here. */
const ICONS: Record<TrustFactKey, LucideIcon> = {
  experience: Award,
  warranty: ShieldCheck,
  emergency: Siren,
  insured: Umbrella,
  survey: ClipboardCheck,
  "low-voltage": Wrench,
  supervision: UserCheck,
};

export function TrustBar() {
  return (
    <section className="border-b border-slate-200 bg-white" aria-label="נתוני אמון">
      <Container className="py-8">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_FACTS.map((fact) => {
            const Icon = ICONS[fact.key];
            return (
              <li key={fact.key} className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-primary">{fact.text}</span>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 border-t border-slate-100 pt-6">
          {/* "We install" only — never "authorized" or "dealer" (business-facts §D) */}
          <p className="text-center text-xs font-semibold tracking-wide text-slate-400 uppercase">
            מתקינים ציוד של המותגים המובילים בעולם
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
