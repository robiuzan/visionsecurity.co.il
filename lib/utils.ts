import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import type { Service } from "@/lib/types";

/**
 * Merge conditional class names and resolve Tailwind conflicts.
 * Use for every dynamic `className` in the codebase.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * The URL every link to a service uses. The flagship's canonical home is /construction/
 * (docs/keyword-map.md §7): its /services/construction-guidance/ twin canonicalises there and is
 * left out of the sitemap, so no link may point at the twin.
 */
export function serviceHref(service: Pick<Service, "slug" | "flagship">): string {
  return service.flagship ? "/construction/" : `/services/${service.slug}/`;
}
