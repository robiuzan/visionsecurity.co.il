import { services } from "@/data/services";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { ServiceCard } from "@/components/sections/ServiceCard";

export function ServicesGrid({
  title = "השירותים שלנו",
  subtitle = "מעטפת הגנה מלאה — מתוכננת, מותקנת ומלווה על ידי צוות אחד.",
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <section id="services" className="bg-slate-50 py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">{title}</h2>
          <p className="mt-3 text-slate-600">{subtitle}</p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.slug} delay={index * 0.05}>
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
