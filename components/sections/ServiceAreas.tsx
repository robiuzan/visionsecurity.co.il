import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import { cities } from "@/data/cities";
import { IN_CORE_AREAS, NATIONWIDE_LINE } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Homepage band linking the service-area cluster. This is the chrome link that
 * keeps /service-areas/ and the ten city pages reachable — before it existed,
 * eleven routes had no inbound link from anywhere a visitor actually lands.
 */
export function ServiceAreas() {
  return (
    <section className="bg-slate-50 py-16 sm:py-20 lg:py-24" aria-labelledby="service-areas-title">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2
            id="service-areas-title"
            className="font-heading text-3xl font-bold text-primary sm:text-4xl"
          >
            אזורי שירות
          </h2>
          {/* The places in their typed ב-forms (IN_CORE_AREAS); NATIONWIDE_LINE is a way of working
              and never takes a ב (lib/site.ts) */}
          <p className="mt-3 text-slate-600">
            מתקינים ומלווים לקוחות {IN_CORE_AREAS}, ומחוצה להם — {NATIONWIDE_LINE}. בחרו את העיר
            שלכם.
          </p>
        </Reveal>

        <Reveal delay={0.05}>
          <ul className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {cities.map((city) => (
              <li key={city.slug}>
                <Link
                  href={`/service-areas/${city.slug}/`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-primary ring-1 ring-slate-200 transition hover:ring-secondary"
                >
                  <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
                  {city.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <Link
              href="/service-areas/"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary hover:underline"
            >
              לכל אזורי השירות
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
