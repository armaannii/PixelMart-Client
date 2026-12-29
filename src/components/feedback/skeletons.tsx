import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const columnClasses = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;

/** Mirrors ProductCard's layout so content does not jump when data arrives. */
export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-card",
        className,
      )}
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-2/5" />
        <div className="mt-auto flex items-end justify-between pt-3">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-9 w-16 rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 4,
  columns = 4,
  className,
}: {
  count?: number;
  columns?: keyof typeof columnClasses;
  className?: string;
}) {
  return (
    <div role="status">
      <span className="sr-only">Loading products…</span>
      <div
        aria-hidden="true"
        className={cn("grid grid-cols-1 gap-5 sm:gap-6", columnClasses[columns], className)}
      >
        {Array.from({ length: count }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export function TextBlockSkeleton({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div role="status" className={cn("space-y-2.5", className)}>
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true" className="space-y-2.5">
        {Array.from({ length: lines }, (_, index) => (
          <Skeleton key={index} className={cn("h-4", index === lines - 1 && "w-2/3")} />
        ))}
      </div>
    </div>
  );
}
