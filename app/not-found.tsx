import { Home, Phone } from "lucide-react";
import { SITE, TEL_HREF } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="bg-slate-50 py-24 sm:py-32">
      {/* Fleet live-kit: this page answers every unknown URL, so no path in live.config.mjs can
          mark it calm — it marks itself: no seasonal line, no card (lib/live/live-core.css,
          public/assets/live.js). */}
      <div data-live-calm-page hidden />
      <Container className="max-w-xl text-center">
        <p className="font-heading text-6xl font-extrabold text-primary">404</p>
        <h1 className="mt-4 font-heading text-2xl font-bold text-primary">הדף לא נמצא</h1>
        <p className="mt-3 text-slate-600">
          הדף שחיפשתם לא קיים או הועבר. אפשר לחזור לדף הבית או פשוט לחייג אלינו.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary" size="lg">
            <Home className="h-5 w-5" aria-hidden="true" />
            חזרה לדף הבית
          </ButtonLink>
          <ButtonLink href={TEL_HREF} data-cta="notfound-call" variant="accent" size="lg">
            <Phone className="h-5 w-5" aria-hidden="true" />
            <span dir="ltr">{SITE.phone}</span>
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
