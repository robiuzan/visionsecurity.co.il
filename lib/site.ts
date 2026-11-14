/**
 * Single source of truth for factual business data (NAP), locale, and brand tokens.
 * This file holds DATA/CONFIG only.
 */

import siteManifest from "@/site.config.json";
import { whatsappHref as kitWhatsappHref, type SiteManifest } from "@ishub/site-kit";

/** Normalized per-site manifest (single source of truth for NAP/identity/schema). */
export const manifest = siteManifest as unknown as SiteManifest;

/**
 * The three regions served directly (docs/business-facts.md §F); coreAreas, serviceAreas,
 * coverageLine, CORE_AREAS_LINE and areaServed are built from it; IN_AREA / IN_CORE_AREAS are its
 * typed ב-forms.
 */
const CORE_AREAS = ["מרכז הארץ", "גוש דן", "השרון"] as const;

/**
 * Service beyond the core areas — by arrangement (owner in chat, 2026-11-13, business-facts §K).
 * A way of working, not a place: never put a ב in front of it, and never model it as an area.
 */
export const NATIONWIDE_LINE = "שירות ארצי בתיאום";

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

  // Coverage (business-facts §F, §K). `coreAreas` are places; `serviceAreas` is the coverage as
  // entries (the new-city checklist reads it; no component renders it); `coverageLine` is that list
  // as one phrase.
  coreAreas: CORE_AREAS,
  serviceAreas: [...CORE_AREAS, NATIONWIDE_LINE],
  coverageLine: `${CORE_AREAS.join(", ")} ו${NATIONWIDE_LINE}`,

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

/** 24/7 emergency service — confirmed by the owner in chat, 2026-11-13 (business-facts §E1, §K). */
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

/** The text of one confirmed trust fact, for a sentence that states it — never retype the fact. */
export function trustFactText(key: TrustFactKey): string {
  return TRUST_FACTS.find((fact) => fact.key === key)?.text ?? "";
}

/**
 * The core areas as one phrase, for copy that names where we work. Service beyond them is by
 * arrangement (NATIONWIDE_LINE, confirmed 2026-11-13, §K) — the full line is `SITE.coverageLine`.
 * A bare list: never put ב in front of it (that prefixes the first area only) — use IN_CORE_AREAS.
 */
export const CORE_AREAS_LINE = `${CORE_AREAS[0]}, ${CORE_AREAS[1]} ו${CORE_AREAS[2]}`;

/**
 * Each core area in its ב-form, for copy that says where a service is given. Typed per region on
 * purpose: ב + השרון drops the article («בשרון»), and a rule that strips a leading ה would break a
 * name whose ה is a root letter («בהוד השרון», never «בוד השרון»). The Record type keeps it total:
 * a new core area does not compile until its ב-form is written here.
 */
export const IN_AREA: Record<(typeof CORE_AREAS)[number], string> = {
  "מרכז הארץ": "במרכז הארץ",
  "גוש דן": "בגוש דן",
  השרון: "בשרון",
};

/**
 * The core areas as one ב-phrase («במרכז הארץ, בגוש דן ובשרון»), for answer copy that says where
 * a service is given. Built from IN_AREA, so it follows CORE_AREAS — never type the phrase.
 */
export const IN_CORE_AREAS = `${IN_AREA[CORE_AREAS[0]]}, ${IN_AREA[CORE_AREAS[1]]} ו${IN_AREA[CORE_AREAS[2]]}`;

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

/** Design tokens (Brief Part F2). Keep in sync with the @theme tokens in app/globals.css. */
export const BRAND = {
  colors: {
    primary: "#0A2540",
    secondary: "#1D75BD",
    accent: "#06B6D4",
    accentAlt: "#F59E0B",
  },
} as const;
