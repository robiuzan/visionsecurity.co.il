/** Shared domain types. */

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface Service {
  /** URL slug (English, kebab-case) — used by /services/[slug] and sitemap. */
  slug: string;
  /** Display title (Hebrew). */
  title: string;
  /** Short one-liner shown on cards. */
  tagline: string;
  /** Full paragraph description (Hebrew). */
  description: string;
  /** Icon key — resolved to a lucide icon in components/ui/ServiceIcon. */
  icon: string;
  /** Who the service is for (Hebrew). */
  audience: string;
  /** Benefit/spec bullets. */
  highlights: string[];
  /** Optional per-service process steps. */
  process?: string[];
  /** Service-specific FAQ. */
  faqs: ServiceFaq[];
  /** Flagship differentiator (construction-phase project management). */
  flagship?: boolean;
}

export interface City {
  slug: string;
  name: string;
  /** Coverage region the city belongs to — must match a SITE.serviceAreas entry. */
  region: "גוש דן" | "השרון" | "מרכז הארץ";
  /**
   * The answer block (content-standards.md §5): 40–60 words directly answering
   * "does Vision Security serve this city", self-contained and city-specific.
   */
  intro: string;
  /** What this city's building stock means for a security install — public facts only. */
  buildingStock: string;
  /** One practical, city-specific working note (scheduling/coordination reality). */
  localNote: string;
  /** 2–3 questions that would read oddly for any other city. */
  faqs: ServiceFaq[];
  /** Slugs of geographically adjacent cities, rendered as "nearby areas" links. */
  nearby: string[];
}

export interface Faq {
  question: string;
  answer: string;
  category?: string;
}

export interface Testimonial {
  author: string;
  role: string;
  body: string;
  rating?: number;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface LeadPayload {
  name: string;
  phone: string;
  service?: string;
  message?: string;
  /** Honeypot — must be empty for a genuine submission. */
  bot_trap?: string;
}
