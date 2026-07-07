import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({ rating = 5, className }: { rating?: number; className?: string }) {
  const stars = Array.from({ length: 5 }, (_, i) => i < rating);
  return (
    <div
      className={cn("flex items-center gap-0.5", className)}
      role="img"
      aria-label={`${rating} מתוך 5 כוכבים`}
    >
      {stars.map((filled, i) => (
        <Star
          key={i}
          className={cn("h-4 w-4", filled ? "fill-amber-400 text-amber-400" : "text-slate-300")}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
