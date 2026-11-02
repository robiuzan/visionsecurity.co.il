import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/Container";

/**
 * A full-bleed band with the site's standard vertical rhythm. Added for the page-images kit
 * (CLAUDE.md §15): its TeamTeaser and the gallery page render inside a Section.
 */
export function Section({
  id,
  tone = "white",
  className,
  children,
}: {
  id?: string;
  tone?: "white" | "muted";
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 py-16 sm:py-20",
        tone === "muted" ? "bg-slate-50" : "bg-white",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}
