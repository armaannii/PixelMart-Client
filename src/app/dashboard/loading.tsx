import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder shown while a dashboard page segment loads. */
export default function DashboardLoading() {
  return (
    <div role="status" className="space-y-6 p-4 sm:p-8" aria-label="Loading dashboard">
      <span className="sr-only">Loading dashboard…</span>
      <div aria-hidden="true" className="space-y-4">
        <Skeleton className="h-9 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}
