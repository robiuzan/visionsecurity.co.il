import type { ReactNode } from "react";
import { CheckCircle2, Phone, Quote } from "lucide-react";
import { SITE, TEL_HREF } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

const trustChips = [
  "מעל 10 שנות ניסיון · מאז 2014",
  "התמחות במערכות מתח נמוך",
  "ליווי אישי בפיקוח בעל החברה",
];

/**
 * `figure` (CLAUDE.md §15) splits the hero from `lg`: text and chips on the start side, the image on
 * the end side. On phones the image follows the CTA row and comes before the chips, so the call
 * buttons stay first. The figure is the page's priority image, so it never sits inside a Reveal.
 * Without it the hero is exactly as before.
 */
export function Hero({ figure }: { figure?: ReactNode } = {}) {
  const split = Boolean(figure);
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary via-primary to-[#07182b] text-white">
      {/* Decorative depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute start-8 top-10 h-72 w-72 rounded-full bg-secondary/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-4 bottom-0 h-72 w-72 rounded-full bg-accent/20 blur-3xl"
      />

      <Container className={cn("relative py-20 sm:py-28", split ? "lg:py-20" : "lg:py-32")}>
        <div
          className={cn(
            split
              ? "grid items-center gap-10 text-center lg:grid-cols-2 lg:gap-12 lg:text-start"
              : "mx-auto max-w-3xl text-center",
          )}
        >
          <div>
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-slate-200">
                <Quote className="h-4 w-4 text-accent" aria-hidden="true" />
                {SITE.name} · פתרונות אבטחה חכמים
              </p>
            </Reveal>

            <Reveal delay={0.05}>
              <h1
                className={cn(
                  "mt-6 font-heading text-4xl leading-tight font-extrabold sm:text-5xl",
                  split ? "lg:text-5xl" : "lg:text-6xl",
                )}
              >
                אבטחה שמתוכננת נכון — <span className="text-accent">מהיסודות.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.1}>
              <p
                className={cn(
                  "mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300",
                  split && "lg:mx-0",
                )}
              >
                מליווי אישי בשלבי התכנון והבנייה ועד להתקנת מצלמות אבטחה, מערכות אזעקה ותקשורת
                מהמתקדמות בעולם — אנחנו מעניקים לכם מעטפת הגנה חכמה, מקצועית ומשתלמת שמבטיחה לכם שקט
                נפשי מלא.
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <div
                className={cn(
                  "mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row",
                  split && "lg:justify-start",
                )}
              >
                <ButtonLink
                  href={TEL_HREF}
                  data-cta="hero-call"
                  variant="accent"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <Phone className="h-5 w-5" aria-hidden="true" />
                  חייגו עכשיו: <span dir="ltr">{SITE.phone}</span>
                </ButtonLink>
                <ButtonLink
                  href="#lead-form"
                  variant="light"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  לקבלת הצעת מחיר
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          {split && (
            <div className="mx-auto w-full max-w-xl lg:col-start-2 lg:row-span-2 lg:row-start-1">
              {figure}
            </div>
          )}

          <Reveal delay={0.2}>
            <ul
              className={cn(
                "flex flex-col flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-300 sm:flex-row",
                split ? "lg:justify-start" : "mt-10",
              )}
            >
              {trustChips.map((chip) => (
                <li key={chip} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                  {chip}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
