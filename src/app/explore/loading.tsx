import { ProductGridSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Route-level placeholder shown while the explore results segment loads. */
export default function ExploreLoading() {
  return (
    <Container className="py-10 sm:py-14">
      <div role="status" className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <span className="sr-only">Loading products…</span>
        <div aria-hidden="true" className="hidden space-y-4 lg:block">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <div>
          <Skeleton className="mb-6 h-20 w-full" aria-hidden="true" />
          <ProductGridSkeleton />
        </div>
      </div>
    </Container>
  );
}
