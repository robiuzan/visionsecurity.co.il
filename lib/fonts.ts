import { Rubik, Heebo } from "next/font/google";

/** Headings — Rubik (Brief Part F3). Exposed as CSS var `--font-heading`. */
export const rubik = Rubik({
  subsets: ["hebrew", "latin"],
  variable: "--font-heading",
  display: "swap",
});

/** Body — Heebo (Brief Part F3). Exposed as CSS var `--font-body`. */
export const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-body",
  display: "swap",
});

/** Convenience: apply both font variables to the <html> element. */
export const fontVariables = `${rubik.variable} ${heebo.variable}`;
