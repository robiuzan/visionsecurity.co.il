import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { services } from "@/data/services";
import { cities } from "@/data/cities";
import { solutions } from "@/data/solutions";
import { guides } from "@/data/guides";

/**
 * Absolute URL with a trailing slash, matching `trailingSlash: true` in
 * next.config.mjs. Without this the sitemap lists `/services`, which the host
 * 307-redirects to `/services/` — crawlers pay for a hop on every entry.
 */
function url(path: string): string {
  return `${SITE.url}${path}/`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPaths = [
    "",
    "/services",
    "/construction",
    "/about",
    "/projects",
    "/reviews",
    "/faq",
    "/contact",
    "/service-areas",
    "/solutions",
    "/guides",
    "/pricing",
    "/legal/privacy",
    "/legal/accessibility",
    "/legal/terms",
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: url(path),
    lastModified: now,
  }));

  // The flagship service page canonicalises to /construction/ (already in
  // staticPaths) — a sitemap lists canonical URLs only, so it is excluded here.
  const serviceRoutes: MetadataRoute.Sitemap = services
    .filter((service) => !service.flagship)
    .map((service) => ({
      url: url(`/services/${service.slug}`),
      lastModified: now,
    }));

  const cityRoutes: MetadataRoute.Sitemap = cities.map((city) => ({
    url: url(`/service-areas/${city.slug}`),
    lastModified: now,
  }));

  const solutionRoutes: MetadataRoute.Sitemap = solutions.map((solution) => ({
    url: url(`/solutions/${solution.slug}`),
    lastModified: now,
  }));

  // Guides carry a real dateModified — the one place lastModified is not "now".
  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: url(`/guides/${guide.slug}`),
    lastModified: new Date(guide.dateModified),
  }));

  return [...staticRoutes, ...serviceRoutes, ...cityRoutes, ...solutionRoutes, ...guideRoutes];
}
