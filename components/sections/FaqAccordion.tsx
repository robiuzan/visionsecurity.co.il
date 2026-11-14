import { ChevronDown } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

interface FaqItem {
  question: string;
  answer: string;
}

/** Accessible accordion using native <details> — zero client JS. */
export function FaqAccordion({
  items,
  title = "שאלות נפוצות",
  subtitle,
  withBackground = true,
}: {
  items: FaqItem[];
  title?: string;
  subtitle?: string;
  withBackground?: boolean;
}) {
  return (
    <section className={withBackground ? "bg-white py-16 sm:py-20 lg:py-24" : ""}>
      <Container className="max-w-3xl">
        <Reveal className="text-center">
          <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-3 text-slate-600">{subtitle}</p>}
        </Reveal>

        <div className="mt-10 flex flex-col gap-3">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-card border border-slate-200 bg-white px-5 open:border-secondary/40 open:shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-heading text-base font-semibold text-primary marker:hidden focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-hidden">
                {item.question}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-secondary transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-5 text-sm leading-relaxed text-slate-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
