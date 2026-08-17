import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { services } from "@/data/services";
import { cities } from "@/data/cities";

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

  return [...staticRoutes, ...serviceRoutes, ...cityRoutes];
}
