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
  /** Question-form heading for the answer block, e.g. "מה כולל שירות התקנת מצלמות אבטחה?" */
  answerQuestion: string;
  /** The answer block (content-standards.md §5): 40–60 words, self-contained, verified facts only. */
  answer: string;
  /** Concrete scope — equipment class, what a typical install covers, what is and isn't included. */
  scope: string;
  /** When this service is the right call, written for its actual buyer. */
  whenYouNeedIt: string[];
  /** Benefit/spec bullets. */
  highlights: string[];
  /** Optional per-service process steps. */
  process?: string[];
  /** Service-specific FAQ. */
  faqs: ServiceFaq[];
  /** Flagship differentiator (construction-phase project management). */
  flagship?: boolean;
  /** Short label for the hero's service picker, e.g. "מצלמות אבטחה". */
  shortTitle: string;
  /**
   * Meta description, 140–160 chars (keyword-map.md §5): the offer, the area, the differentiator,
   * the phone. Confirmed facts only.
   */
  metaDescription: string;
  /**
   * The «בקצרה» box under the answer block: scope and price basis in one line each, and the
   * duration where the owner confirmed one. Warranty and area come from lib/site.ts (TRUST_FACTS,
   * SITE.coverageLine), never typed per service.
   */
  atAGlance: {
    /** What the job includes, one line. */
    includes: string;
    /** What the price is built from — never a number until business-facts §E confirms one. */
    priceBasis: string;
    /** How long the job usually takes — only where the owner confirmed one (business-facts §E1). */
    duration?: string;
  };
  /** What drives this service's cost — no prices, no ranges (business-facts §E). */
  costDrivers: string[];
  /**
   * «מה לבדוק לפני שבוחרים מתקין» — honest buyer advice, each point one the business meets.
   * Never a licence, insurance or standard point (content-standards §3, service page item 8): no
   * licence or standard can be named, and «מבוטחים» names no carrier (business-facts §D, §K).
   */
  buyerChecklist: string[];
  /** Guide slugs to link from this service page, relevance order (2–3). */
  relatedGuides: string[];
  /** Solution (property-type) slugs to link from this service page, relevance order (2–3). */
  relatedSolutions: string[];
}

export interface City {
  slug: string;
  name: string;
  /**
   * Coverage region the city belongs to — one of SITE.coreAreas; its ב-form is IN_AREA
   * (lib/site.ts).
   */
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

/**
 * Audience / property-type page (growth-plan §3.2). Buyers search by property
 * type, not by service — these pages own those clusters and route into the
 * service pages.
 */
export interface Solution {
  /** English kebab-case slug under /solutions/. */
  slug: string;
  /** Short label for cards and nav (Hebrew). */
  name: string;
  /** H1 and title base — the search phrase, e.g. "מצלמות אבטחה לבית פרטי". */
  title: string;
  /** Meta description, 140–160 chars. */
  description: string;
  /** Icon key resolved in components/ui/ServiceIcon.tsx. */
  icon: string;
  /** Question-form heading for the answer block. */
  answerQuestion: string;
  /** 40–60 word answer block. */
  answer: string;
  /** The buyer's situation — what is actually at stake for this property type. */
  situation: string;
  /** What a typical setup for this property type includes. */
  typicalSetup: string[];
  /** What to watch for / decide — the non-obvious part. */
  considerations: string;
  /** Service slugs this solution draws on, in relevance order. */
  services: string[];
  /** City slugs where this buyer type is most common (links, not claims). */
  cities: string[];
  /** Guide slugs this buyer would read before deciding, relevance order (2–3). */
  guides: string[];
  faqs: ServiceFaq[];
}

/** One block of a guide body. Exactly one of the content kinds is set per block. */
export interface GuideSection {
  /** Question-form <h2>. */
  heading: string;
  /**
   * Paragraphs that introduce the block — rendered straight under the heading, before the table and
   * the bullets. `paragraphs` render after them. Render order: heading → intro → table → bullets →
   * paragraphs → figure.
   */
  intro?: string[];
  paragraphs?: string[];
  bullets?: string[];
  /** A comparison a reader would screenshot. */
  table?: { headers: string[]; rows: string[][] };
  /** The guide's `mid` image renders at the end of this section (CLAUDE.md §15). */
  figure?: "mid";
}

/** Long-form guide (growth-plan §3.3). Author is the business entity until a named person exists. */
export interface Guide {
  /** English kebab-case slug under /guides/. */
  slug: string;
  /** The question, verbatim — doubles as H1 and headline. */
  title: string;
  /** Meta description, 140–160 chars. */
  description: string;
  /** ISO date, dd/mm/yyyy is for display only. */
  datePublished: string;
  dateModified: string;
  /** Answer block — the whole answer in the first 60 words. */
  answer: string;
  sections: GuideSection[];
  /** Service slugs to link in-copy, relevance order. */
  relatedServices: string[];
  /** Guide slugs to link at the end. */
  relatedGuides: string[];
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
