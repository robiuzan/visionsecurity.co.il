import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Phone, Quote, Siren } from "lucide-react";
import {
  CORE_AREAS_LINE,
  EMERGENCY_LINE,
  SITE,
  TEL_HREF,
  TRUST_FACTS,
  whatsappUrl,
} from "@/lib/site";
import { services } from "@/data/services";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

/** The hero's chips — confirmed facts only (TRUST_FACTS). The full four sit in the TrustBar below. */
const HERO_FACTS = TRUST_FACTS.filter((fact) =>
  (["experience", "warranty", "survey", "supervision"] as const).some((key) => key === fact.key),
);

/** The flagship's canonical home is /construction/ (docs/keyword-map.md §7). */
const serviceHref = (slug: string, flagship?: boolean) =>
  flagship ? "/construction/" : `/services/${slug}/`;

/**
 * `figure` (CLAUDE.md §15) splits the hero from `lg`: text and chips on the start side, the image on
 * the end side. On phones the image follows the CTA row and the service picker and comes before the
 * chips, so the call buttons stay first. The figure is the page's priority image, so it never sits
 * inside a Reveal. Without it the hero is exactly as before.
 *
 * The H1 carries the homepage's primary term (keyword-map.md §4/§7); call is the one primary CTA,
 * WhatsApp the second (ux-cro-security.md §1–§3). The picker is plain links — no script.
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
                {/* «אבטחה שמתוכננת נכון» is quoted by the owner-approved evergreen line in
                    content/live/_campaigns.mjs — keep it word for word */}
                התקנת מצלמות אבטחה ומערכות אזעקה —{" "}
                <span className="text-accent">אבטחה שמתוכננת נכון, מהיסודות.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.1}>
              <p
                className={cn(
                  "mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300",
                  split && "lg:mx-0",
                )}
              >
                {SITE.name} מתקינה מצלמות אבטחה, מערכות אזעקה, אינטרקום ובקרת כניסה לבתים, לעסקים
                ולבנייני מגורים ב{CORE_AREAS_LINE} — ומלווה פרויקטים כבר משלב התכנון, כדי שהמערכת
                תיבנה נכון מההתחלה ותעניק לכם שקט נפשי מלא.
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <div
                className={cn(
                  "mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap",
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
                  href={whatsappUrl()}
                  data-cta="hero-whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="light"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  וואטסאפ
                </ButtonLink>
                <ButtonLink
                  href="#lead-form"
                  data-cta="hero-quote"
                  variant="light"
                  size="lg"
                  className="w-full bg-transparent text-white ring-white/40 hover:bg-white/10 sm:w-auto"
                >
                  לקבלת הצעת מחיר
                </ButtonLink>
              </div>
              {/* 24/7 emergency service — confirmed by the owner, 2026-11-13 (business-facts §E1) */}
              <div className={cn("mt-4 flex justify-center", split && "lg:justify-start")}>
                <a
                  href={TEL_HREF}
                  data-cta="hero-emergency"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-alt px-5 text-sm font-bold text-primary shadow-sm transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                >
                  <Siren className="h-4 w-4" aria-hidden="true" />
                  {EMERGENCY_LINE} — <span dir="ltr">{SITE.phone}</span>
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <nav aria-labelledby="hero-picker-label" className="mt-7">
                <p id="hero-picker-label" className="text-sm font-semibold text-slate-200">
                  מה אתם צריכים?
                </p>
                <ul
                  className={cn(
                    "mt-3 flex flex-wrap items-center justify-center gap-2",
                    split && "lg:justify-start",
                  )}
                >
                  {services.map((service) => (
                    <li key={service.slug}>
                      <Link
                        href={serviceHref(service.slug, service.flagship)}
                        data-cta={`hero-service-${service.slug}`}
                        className="inline-flex min-h-11 items-center rounded-full bg-white/10 px-4 text-sm font-medium text-white ring-1 ring-white/20 transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                      >
                        {service.shortTitle}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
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
              {HERO_FACTS.map((fact) => (
                <li key={fact.key} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                  {fact.text}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
