import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { services } from "@/data/services";
import { cities } from "@/data/cities";
import { solutions } from "@/data/solutions";
import { guides } from "@/data/guides";

/**
 * Absolute URL with a trailing slash, matching `trailingSlash: true` in
 * next.config.mjs. Without this the sitemap lists `/services`, which the host
 * 308-redirects to `/services/` — crawlers pay for a hop on every entry.
 */
function url(path: string): string {
  return `${SITE.url}${path}/`;
}

/**
 * Canonical, indexable URLs only. lastmod is optional, and Google uses it only while it is
 * consistently and verifiably accurate — so only guides carry lastModified (their real
 * dateModified). Every other entry leaves it out rather than stamping the build time on a
 * page that did not change.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Hand-maintained. Not listed: the noindex pages (/contact/thank-you/, /legal/terms/) and
  // the 404. CI's sitemap-parity step derives those exclusions from the emitted noindex
  // pages, so a new static route that is missing here fails CI.
  const staticPaths = [
    "",
    "/services",
    "/construction",
    "/about",
    "/gallery",
    "/reviews",
    "/faq",
    "/contact",
    "/service-areas",
    "/solutions",
    "/guides",
    "/pricing",
    "/legal/privacy",
    "/legal/accessibility",
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: url(path),
  }));

  // The flagship service page canonicalises to /construction/ (already in
  // staticPaths) — a sitemap lists canonical URLs only, so it is excluded here.
  const serviceRoutes: MetadataRoute.Sitemap = services
    .filter((service) => !service.flagship)
    .map((service) => ({
      url: url(`/services/${service.slug}`),
    }));

  const cityRoutes: MetadataRoute.Sitemap = cities.map((city) => ({
    url: url(`/service-areas/${city.slug}`),
  }));

  const solutionRoutes: MetadataRoute.Sitemap = solutions.map((solution) => ({
    url: url(`/solutions/${solution.slug}`),
  }));

  // Only guides carry lastModified — their real dateModified.
  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: url(`/guides/${guide.slug}`),
    lastModified: new Date(guide.dateModified),
  }));

  return [...staticRoutes, ...serviceRoutes, ...cityRoutes, ...solutionRoutes, ...guideRoutes];
}
