/**
 * Single source of truth for factual business data (NAP), locale, and brand tokens.
 * This file holds DATA/CONFIG only.
 */

import siteManifest from "@/site.config.json";
import { whatsappHref as kitWhatsappHref, type SiteManifest } from "@ishub/site-kit";

/** Normalized per-site manifest (single source of truth for NAP/identity/schema). */
export const manifest = siteManifest as unknown as SiteManifest;

export const SITE = {
  name: manifest.brandName ?? "",
  nameEn: manifest.brandNameEn ?? "",
  legalName: manifest.legalName ?? "",
  url: manifest.url,
  locale: manifest.locale,
  languageCode: "he",
  dir: manifest.dir,
  founded: manifest.foundedYear ?? 0,

  // Contact (Brief Part A4) — from the shared manifest. tel: keeps local format (see TEL_HREF).
  phone: manifest.contact.phoneDisplay,
  phoneDigits: manifest.contact.phoneDisplay.replace(/\D/g, ""),
  phoneE164: manifest.contact.phoneE164,
  whatsappNumber: manifest.contact.whatsappE164.replace(/\D/g, ""),
  email: manifest.contact.email,
  /** Web3Forms PUBLIC access key (per-site UUID). Delivery inbox = email. null until provisioned. */
  formAccessKey: (manifest.contact as { formAccessKey?: string | null }).formAccessKey ?? null,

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
    googleReviews:
      "https://www.google.com/search?q=%D7%95%D7%95%D7%99%D7%96%D7%9F+%D7%A1%D7%A7%D7%99%D7%95%D7%A8%D7%99%D7%98%D7%99",
  },
} as const;

/** WhatsApp default message (BUILD prompt Part 2.1). */
export const WHATSAPP_DEFAULT_TEXT = "שלום, אשמח לקבל הצעת מחיר למערכות אבטחה";

/** Build a wa.me deep link with an optional pre-filled message. */
export function whatsappUrl(text: string = WHATSAPP_DEFAULT_TEXT): string {
  return kitWhatsappHref(manifest, text);
}

export const TEL_HREF = `tel:${SITE.phoneDigits}`;

/** 24/7 emergency service — confirmed by the owner in chat, 2026-11-13 (business-facts §A, §E1). */
export const EMERGENCY_LINE = "שירות חירום 24/7";

/**
 * The confirmed trust facts — the ONLY trust claims a component may show (docs/business-facts.md:
 * founded §A, warranty §D/§J, the owner's supervision §G; insurance, the free survey and 24/7
 * emergency service confirmed by the owner in chat on 2026-11-13, §D/§E1). No licence, standard or
 * certification is here: none is confirmed, and a badge for one is fabrication. "מבוטחים" names no
 * carrier or policy type, because none was given.
 *
 * `namesOwner` marks the line that names the owner. CLAUDE.md §15 D19 keeps it more than one
 * screen away from any person in a page image, so a surface beside a figure filters it out.
 */
export const TRUST_FACTS = [
  {
    key: "experience",
    text: `מאז ${SITE.founded} · מעל 10 שנות ניסיון`,
    namesOwner: false,
  },
  { key: "warranty", text: "אחריות שנה על ההתקנה ועל הציוד", namesOwner: false },
  { key: "emergency", text: EMERGENCY_LINE, namesOwner: false },
  { key: "insured", text: "מבוטחים", namesOwner: false },
  { key: "survey", text: "סיור ואפיון בנכס ללא עלות", namesOwner: false },
  { key: "low-voltage", text: "התמחות במערכות מתח נמוך", namesOwner: false },
  { key: "supervision", text: "ליווי אישי בפיקוח בעל החברה", namesOwner: true },
] as const;

export type TrustFactKey = (typeof TRUST_FACTS)[number]["key"];

/**
 * The core areas, for copy that names where we work. Service beyond them is by arrangement
 * («שירות ארצי בתיאום», confirmed 2026-11-13, §F) — the full line is `SITE.coverageLine`.
 */
export const CORE_AREAS_LINE = "מרכז הארץ, גוש דן והשרון";

/** Equipment brands we install — never implies authorization or dealership (business-facts §D). */
export const BRANDS = ["Hikvision", "Dahua", "Provision-ISR", "Risco", "Ajax", "Pima", "Commax"];

/** Primary navigation (services dropdown is composed from data/services.ts). */
export const NAV_LINKS = [
  { href: "/", label: "בית" },
  { href: "/services", label: "שירותים", hasDropdown: true },
  { href: "/construction", label: "ליווי בבנייה" },
  { href: "/service-areas", label: "אזורי שירות" },
  { href: "/pricing", label: "מחירים" },
  { href: "/about", label: "אודות" },
  { href: "/gallery", label: "גלריה" },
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
