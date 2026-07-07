/**
 * Single source of truth for factual business data (NAP), locale, and brand tokens.
 * This file holds DATA/CONFIG only.
 */

export const SITE = {
  name: "וויז'ן סקיוריטי",
  nameEn: "Vision Security",
  legalName: "וויז'ן סקיוריטי",
  url: "https://visionsecurity.co.il",
  locale: "he-IL",
  languageCode: "he",
  dir: "rtl" as const,
  founded: 2014,

  // Contact (Brief Part A4)
  phone: "055-6601006",
  phoneDigits: "0556601006",
  phoneE164: "+972556601006",
  whatsappNumber: "972556601006",
  email: "info@visionsecurity.co.il",

  // Coverage (BUILD prompt Part 2.1)
  serviceAreas: ["מרכז הארץ", "גוש דן", "השרון", "שירות ארצי בתיאום"],
  coverageLine: "מרכז הארץ, גוש דן, השרון ושירות ארצי בתיאום",

  // Hours (BUILD prompt Part 2.1)
  hours: {
    weekdays: "א׳–ה׳ 08:00–18:00",
    friday: "ו׳ 08:00–13:00",
  },

  // Social profiles — TODO(client): supply real URLs. Used for JSON-LD sameAs.
  social: {
    facebook: "",
    instagram: "",
    googleReviews: "https://www.google.com/search?q=%D7%95%D7%95%D7%99%D7%96%D7%9F+%D7%A1%D7%A7%D7%99%D7%95%D7%A8%D7%99%D7%98%D7%99",
  },
} as const;

/** WhatsApp default message (BUILD prompt Part 2.1). */
export const WHATSAPP_DEFAULT_TEXT = "שלום, אשמח לקבל הצעת מחיר למערכות אבטחה";

/** Build a wa.me deep link with an optional pre-filled message. */
export function whatsappUrl(text: string = WHATSAPP_DEFAULT_TEXT): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export const TEL_HREF = `tel:${SITE.phoneDigits}`;

/** Authorized equipment brands (BUILD prompt Part 3.2 + brief A3). */
export const BRANDS = [
  "Hikvision",
  "Dahua",
  "Provision-ISR",
  "Risco",
  "Ajax",
  "Pima",
  "Commax",
];

/** Primary navigation (services dropdown is composed from data/services.ts). */
export const NAV_LINKS = [
  { href: "/", label: "בית" },
  { href: "/services", label: "שירותים", hasDropdown: true },
  { href: "/construction", label: "ליווי בבנייה" },
  { href: "/about", label: "אודות" },
  { href: "/projects", label: "פרויקטים" },
  { href: "/contact", label: "צור קשר" },
] as const;

/** Design tokens (Brief Part F2). Keep in sync with tailwind.config.ts. */
export const BRAND = {
  colors: {
    primary: "#0A2540",
    secondary: "#1D75BD",
    accent: "#06B6D4",
    accentAlt: "#F59E0B",
  },
} as const;
