import type { City } from "@/lib/types";

/**
 * Local-SEO city pages — STRUCTURE ONLY (slug + name + adjacency).
 * TODO(confirm): final target-city list depends on the confirmed service area
 * (brief.md Part A4 / H1). This is a central-region starter set.
 *
 * `nearby` is geographic adjacency (verifiable), used for the "nearby areas"
 * cross-links on each city page. Keep 2–4 entries, true neighbours only.
 */
export const cities: City[] = [
  { slug: "tel-aviv", name: "תל אביב", nearby: ["ramat-gan", "givatayim", "holon"] },
  { slug: "ramat-gan", name: "רמת גן", nearby: ["tel-aviv", "givatayim", "petah-tikva"] },
  { slug: "givatayim", name: "גבעתיים", nearby: ["ramat-gan", "tel-aviv"] },
  { slug: "herzliya", name: "הרצליה", nearby: ["raanana", "kfar-saba", "tel-aviv"] },
  { slug: "raanana", name: "רעננה", nearby: ["kfar-saba", "herzliya"] },
  { slug: "kfar-saba", name: "כפר סבא", nearby: ["raanana", "herzliya", "petah-tikva"] },
  { slug: "petah-tikva", name: "פתח תקווה", nearby: ["ramat-gan", "kfar-saba", "tel-aviv"] },
  { slug: "rishon-lezion", name: "ראשון לציון", nearby: ["holon", "tel-aviv"] },
  { slug: "holon", name: "חולון", nearby: ["tel-aviv", "rishon-lezion"] },
  { slug: "netanya", name: "נתניה", nearby: ["herzliya", "raanana"] },
];

export function getCityBySlug(slug: string): City | undefined {
  return cities.find((city) => city.slug === slug);
}

/** Resolve a city's `nearby` slugs into City objects, dropping any stale slug. */
export function getNearbyCities(city: City): City[] {
  return city.nearby.map((slug) => getCityBySlug(slug)).filter((c): c is City => c !== undefined);
}
