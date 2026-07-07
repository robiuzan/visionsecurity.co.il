import type { Config } from "tailwindcss";

/**
 * Vision Security design tokens (Brief Part F2).
 * NOTE (ARCHITECT-RTL): components must use LOGICAL utilities (ps-/pe-/ms-/me-/
 * text-start/text-end/space-x-reverse). Physical directional utilities
 * (ml-/mr-/pl-/pr-/left-/right-/text-left/text-right) are BANNED — the
 * pre-flight hook rejects them.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx,mdx}",
    "./content/**/*.{md,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0A2540", // Navy — trust, authority, night vision
          fg: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#1D75BD", // Tech blue — accents, icons, links
        },
        accent: {
          DEFAULT: "#06B6D4", // Electric cyan — primary CTA
          alt: "#F59E0B", // Amber — high-contrast CTA fallback
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        // Soft-rounded per Brief Part F5
        DEFAULT: "0.5rem",
        card: "1rem",
      },
    },
  },
  plugins: [],
};

export default config;
