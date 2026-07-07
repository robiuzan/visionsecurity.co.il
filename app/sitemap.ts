import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { services } from "@/data/services";
import { cities } from "@/data/cities";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;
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
    url: `${base}${path}`,
    lastModified: now,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = services.map((service) => ({
    url: `${base}/services/${service.slug}`,
    lastModified: now,
  }));

  const cityRoutes: MetadataRoute.Sitemap = cities.map((city) => ({
    url: `${base}/service-areas/${city.slug}`,
    lastModified: now,
  }));

  return [...staticRoutes, ...serviceRoutes, ...cityRoutes];
}
