import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Read-only five-star display. `rounded` snaps fractional ratings to the
 * nearest whole star (product surfaces); review lists pass integer ratings.
 */
export function StarRating({
  rating,
  className = "size-4",
  rounded = false,
}: {
  rating: number;
  className?: string;
  rounded?: boolean;
}) {
  const filled = rounded ? Math.round(Math.min(5, Math.max(0, rating))) : rating;
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            className,
            index < filled ? "fill-coral text-coral" : "fill-muted text-muted-foreground/50",
          )}
        />
      ))}
    </span>
  );
}
