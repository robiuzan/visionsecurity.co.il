import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Long-form text styling (legal pages) via arbitrary child variants — no plugin needed. */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "max-w-none text-start text-slate-600",
        "[&_h2]:mt-10 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-primary",
        "[&_h2:first-child]:mt-0",
        "[&_p]:mt-3 [&_p]:leading-relaxed",
        "[&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:ps-6",
        "[&_a]:font-medium [&_a]:text-secondary [&_a]:underline",
        "[&_strong]:text-primary",
        className,
      )}
    >
      {children}
    </div>
  );
}
