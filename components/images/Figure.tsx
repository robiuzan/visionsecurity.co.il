import type { ReactNode } from "react";
import { SiteImage } from "@ishub/site-kit/components";
import { manifest } from "@/lib/site";
import { imagesDraftMode, type PlacedImage } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * The one way a content image renders on this site: a `PlacedImage` from lib/images.ts, through
 * the kit's `SiteImage` (plain <img> with intrinsic width/height — `images.unoptimized` is true, so
 * next/image would emit no srcset and only add client JS). Dimensions reserve the box; CLS stays 0.
 *
 * `priority` is the page's single LCP candidate — the FIRST content image in DOM order, exactly one
 * per page (scripts/images/check-images-out.mjs fails a page with two, or with a lazy first image).
 * The wrapper carries `id="img-<id>"` so the review board can deep-link a candidate on the real
 * page, and `data-image-id` / `data-image-status` so the gate can match figures to the manifest.
 *
 * In draft mode (`IMAGES_DRAFT=1`) a candidate shows a small badge; a production build never
 * renders a candidate at all, so the badge cannot reach a visitor.
 *
 * Server component. No client JS, no brand hex — the `@theme` tokens from app/globals.css.
 */
export function Figure({
  image,
  priority = false,
  caption = true,
  captionExtra,
  thumbnail = false,
  tone = "light",
  className,
}: {
  image: PlacedImage;
  priority?: boolean;
  /** `false` hides the figcaption (strip tiles, thumbnails); the alt still ships. */
  caption?: boolean;
  /** Extra figcaption content after the caption — the gallery's link to the page it illustrates. */
  captionExtra?: ReactNode;
  /** Render the derived thumbnail when there is one: a card of a `thumb` slot. */
  thumbnail?: boolean;
  /** "dark" for a figure on the navy header bands: slate-600 on navy fails contrast (2.05:1). */
  tone?: "light" | "dark";
  className?: string;
}) {
  const draft = imagesDraftMode && image.status === "candidate";
  const shown = thumbnail && image.thumb ? image.thumb : image;
  const showCaption = caption && (image.caption !== null || captionExtra !== undefined);

  return (
    <figure
      id={`img-${image.id}`}
      data-image-id={image.id}
      data-image-status={image.status}
      className={cn("relative scroll-mt-32", className)}
    >
      <SiteImage
        images={manifest.images}
        src={shown.src}
        alt={image.alt}
        width={shown.width}
        height={shown.height}
        priority={priority}
        className="w-full rounded-card bg-slate-50 ring-1 ring-slate-200"
      />
      {draft && (
        <span
          className={cn(
            "absolute rounded-md border border-accent-alt bg-white font-semibold text-primary",
            thumbnail
              ? "end-0.5 top-0.5 px-0.5 text-[0.5rem] leading-none"
              : "end-2 top-2 px-2 py-0.5 text-xs",
          )}
        >
          טיוטה — ממתין לאישור
        </span>
      )}
      {showCaption && (
        <figcaption
          className={cn(
            "mt-2 text-sm leading-relaxed",
            tone === "dark" ? "text-slate-300" : "text-slate-600",
          )}
        >
          {image.caption}
          {captionExtra !== undefined && <span className="block">{captionExtra}</span>}
        </figcaption>
      )}
    </figure>
  );
}
