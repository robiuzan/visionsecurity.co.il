import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs, type Crumb } from "@/components/sections/Breadcrumbs";

/**
 * `media` (CLAUDE.md §15) puts the page's lead image beside the H1 from `lg` up, and after the
 * CTA row on phones, so the call buttons always come first. Without it the header is unchanged.
 * The media must never sit inside a Reveal: it is the page's priority image.
 */
export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  children,
  media,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs: Crumb[];
  children?: ReactNode;
  media?: ReactNode;
}) {
  const text = (
    <>
      <Breadcrumbs items={breadcrumbs} />
      <h1 className="mt-4 max-w-3xl font-heading text-3xl font-extrabold sm:text-4xl lg:text-5xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-300">{subtitle}</p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </>
  );

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary to-[#07182b] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-0 top-0 h-64 w-64 rounded-full bg-secondary/20 blur-3xl"
      />
      <Container className="relative py-12 sm:py-16">
        {media ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center">
            <div>{text}</div>
            <div className="mx-auto w-full max-w-[420px] lg:max-w-none">{media}</div>
          </div>
        ) : (
          text
        )}
      </Container>
    </section>
  );
}
