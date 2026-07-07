import type { City } from "@/lib/types";

/**
 * Local-SEO city pages — STRUCTURE ONLY (slug + name).
 * TODO(confirm): final target-city list depends on the confirmed service area
 * (brief.md Part A4 / H1). This is a central-region starter set.
 */
export const cities: City[] = [
  { slug: "tel-aviv", name: "תל אביב" },
  { slug: "ramat-gan", name: "רמת גן" },
  { slug: "givatayim", name: "גבעתיים" },
  { slug: "herzliya", name: "הרצליה" },
  { slug: "raanana", name: "רעננה" },
  { slug: "kfar-saba", name: "כפר סבא" },
  { slug: "petah-tikva", name: "פתח תקווה" },
  { slug: "rishon-lezion", name: "ראשון לציון" },
  { slug: "holon", name: "חולון" },
  { slug: "netanya", name: "נתניה" },
];

export function getCityBySlug(slug: string): City | undefined {
  return cities.find((city) => city.slug === slug);
}
