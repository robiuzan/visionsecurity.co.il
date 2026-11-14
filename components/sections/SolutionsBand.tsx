import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { solutions } from "@/data/solutions";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { ServiceIcon } from "@/components/ui/ServiceIcon";

/**
 * Homepage band into the property-type pages. Buyers search by property type,
 * not by service — this is the chrome edge that keeps /solutions/ reachable.
 */
export function SolutionsBand() {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24" aria-labelledby="solutions-band-title">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2
            id="solutions-band-title"
            className="font-heading text-3xl font-bold text-primary sm:text-4xl"
          >
            פתרון לפי סוג הנכס
          </h2>
          <p className="mt-3 text-slate-600">
            אותן מערכות, תכנון שונה לגמרי. בחרו את הנכס שלכם ותראו מה הפתרון כולל.
          </p>
        </Reveal>

        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {solutions.map((solution, index) => (
            <li key={solution.slug}>
              <Reveal delay={index * 0.04}>
                <Link
                  href={`/solutions/${solution.slug}/`}
                  className="group flex h-full flex-col items-center rounded-card bg-slate-50 p-5 text-center ring-1 ring-slate-200 transition hover:bg-white hover:ring-secondary focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-accent">
                    <ServiceIcon name={solution.icon} className="h-6 w-6" />
                  </span>
                  <span className="mt-3 font-heading text-sm font-bold text-primary">
                    {solution.name}
                  </span>
                  <ArrowLeft
                    className="mt-2 h-4 w-4 text-secondary transition group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
