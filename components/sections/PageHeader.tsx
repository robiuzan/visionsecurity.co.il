import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs, type Crumb } from "@/components/sections/Breadcrumbs";

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  children,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs: Crumb[];
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary to-[#07182b] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-0 top-0 h-64 w-64 rounded-full bg-secondary/20 blur-3xl"
      />
      <Container className="relative py-12 sm:py-16">
        <Breadcrumbs items={breadcrumbs} />
        <h1 className="mt-4 max-w-3xl font-heading text-3xl font-extrabold sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-300">{subtitle}</p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </Container>
    </section>
  );
}
