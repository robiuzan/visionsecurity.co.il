import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "accent" | "outline" | "ghost" | "light";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent";

const sizes: Record<Size, string> = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

// Note: accent uses navy text on cyan (contrast ~6.4:1) to pass WCAG AA — white on
// cyan would fail. Primary/outline/light are all AA-compliant on their backgrounds.
const variants: Record<Variant, string> = {
  primary: "bg-primary text-white hover:bg-primary/90",
  accent: "bg-accent text-primary shadow-sm hover:brightness-95",
  outline: "border border-secondary text-secondary hover:bg-secondary hover:text-white",
  ghost: "text-primary hover:bg-slate-100",
  light: "bg-white text-primary ring-1 ring-white/20 hover:bg-slate-100",
};

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

/** Anchor-first button. Internal routes use next/link; external/tel/#anchors use <a>. */
export function ButtonLink({
  href,
  variant = "primary",
  size = "lg",
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  const classes = cn(base, sizes[size], variants[variant], className);
  const isInternal = href.startsWith("/");

  if (isInternal) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className={classes} {...rest}>
      {children}
    </a>
  );
}
