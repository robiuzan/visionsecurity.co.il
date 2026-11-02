import { Figure } from "@/components/images/Figure";
import type { PlacedImage } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * Two separate frames of one kind of scene, side by side: the as-found state and the tidy one. Each
 * is its own watermarked image with its own fixed caption; a split or collage inside one frame is
 * never used, and the words «לפני ואחרי» never appear together (CLAUDE.md §15, D11). With one frame
 * missing, the other renders alone.
 */
export function FigurePair({
  first,
  second,
  priority,
  className,
}: {
  first: PlacedImage | undefined;
  second: PlacedImage | undefined;
  /** The page's single priority image, when it falls in this pair. */
  priority?: "first" | "second";
  className?: string;
}) {
  if (!first && !second) return null;
  return (
    <div className={cn("grid items-start gap-4 sm:grid-cols-2", className)}>
      {first ? <Figure image={first} priority={priority === "first"} /> : null}
      {second ? <Figure image={second} priority={priority === "second"} /> : null}
    </div>
  );
}
