import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Route-level placeholder shown while product details load. */
export default function ProductDetailsLoading() {
  return (
    <Container className="py-10 sm:py-14">
      <div role="status" className="grid gap-10 lg:grid-cols-2">
        <span className="sr-only">Loading product…</span>
        <div aria-hidden="true" className="space-y-4">
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="flex gap-2">
            <Skeleton className="aspect-[4/3] w-20" />
            <Skeleton className="aspect-[4/3] w-20" />
            <Skeleton className="aspect-[4/3] w-20" />
          </div>
        </div>
        <div aria-hidden="true" className="space-y-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </Container>
  );
}
