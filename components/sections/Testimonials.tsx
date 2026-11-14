import { ExternalLink, Quote } from "lucide-react";
import { testimonials } from "@/data/testimonials";
import { SITE } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { StarRating } from "@/components/ui/StarRating";

export function Testimonials() {
  return (
    <section className="bg-slate-50 py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
            לקוחות ממליצים
          </h2>
          <p className="mt-3 text-slate-600">
            שקט נפשי, שקיפות והתקנה נקייה — מה שלקוחות מרגישים בסוף התהליך.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Reveal key={testimonial.author + index} delay={index * 0.05}>
              <figure className="flex h-full flex-col rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <Quote className="h-8 w-8 text-accent/40" aria-hidden="true" />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-slate-700">
                  {testimonial.body}
                </blockquote>
                <figcaption className="mt-5 border-t border-slate-100 pt-4">
                  <StarRating rating={testimonial.rating ?? 5} />
                  <p className="mt-2 font-heading font-bold text-primary">{testimonial.author}</p>
                  <p className="text-xs text-slate-500">{testimonial.role}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href={SITE.social.googleReviews}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-secondary px-6 py-3 text-sm font-semibold text-secondary transition hover:bg-secondary hover:text-white focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:outline-hidden"
          >
            לצפייה בכל הביקורות ב-Google
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </Container>
    </section>
  );
}
