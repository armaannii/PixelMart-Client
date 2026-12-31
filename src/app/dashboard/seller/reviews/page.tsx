"use client";
import { formatNumber } from "@/lib/format";

import { BadgeCheck, Star } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchSellerReviews, type SellerReviewsData } from "@/lib/seller-dashboard-api";
import { cn } from "@/lib/utils";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            "size-4",
            index < rating ? "fill-coral text-coral" : "fill-muted text-muted-foreground/50",
          )}
        />
      ))}
    </span>
  );
}

export default function SellerReviewsPage() {
  const [data, setData] = useState<SellerReviewsData | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetchSellerReviews(page, 10));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Reviews could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Reviews</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        What buyers are saying about your products. Reviews are read-only here — they can only be
        created by verified buyers.
      </p>

      {loading ? (
        <div role="status" className="mt-8 space-y-4">
          <span className="sr-only">Loading reviews…</span>
          <Skeleton className="h-40 w-full" aria-hidden="true" />
          <TextBlockSkeleton lines={4} />
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorState
            title="Reviews unavailable"
            description={error}
            action={
              <Button variant="outline" onClick={() => void load()}>
                Try again
              </Button>
            }
          />
        </div>
      ) : !data || data.reviews.total === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No reviews yet"
            description="Published reviews on your products will appear here."
          />
        </div>
      ) : (
        <>
          <section
            aria-labelledby="rating-summary"
            className="mt-8 grid gap-6 rounded-lg border border-border bg-card p-6 shadow-card sm:grid-cols-[180px_1fr] sm:p-8"
          >
            <div>
              <h2 id="rating-summary" className="sr-only">
                Rating summary
              </h2>
              <p className="font-display text-5xl font-extrabold tracking-tight">
                {data.summary.averageRating ? data.summary.averageRating.toFixed(1) : "—"}
              </p>
              <div className="mt-2">
                <Stars rating={Math.round(data.summary.averageRating)} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {formatNumber(data.summary.totalReviews)} reviews
              </p>
            </div>
            <ul className="space-y-2 self-center" aria-label="Rating distribution">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = data.summary.distribution[stars] ?? 0;
                const percent = data.summary.totalReviews
                  ? Math.round((count / data.summary.totalReviews) * 100)
                  : 0;
                return (
                  <li key={stars} className="flex items-center gap-3 text-sm">
                    <span className="w-8 shrink-0 font-medium">{stars}★</span>
                    <span
                      className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted"
                      aria-hidden="true"
                    >
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{ width: `${percent}%` }}
                      />
                    </span>
                    <span className="w-16 shrink-0 text-right text-muted-foreground">
                      {count} ({percent}%)
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <ul className="mt-6 grid gap-5 md:grid-cols-2">
            {data.reviews.items.map((review) => (
              <li
                key={review.id}
                className="rounded-lg border border-border bg-card p-6 shadow-card"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Stars rating={review.rating} />
                  <span className="sr-only">Rated {review.rating} out of 5</span>
                  {review.verifiedPurchase ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-foreground">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Verified purchase
                    </span>
                  ) : null}
                </div>
                {review.title ? (
                  <h3 className="mt-3 font-display text-base font-bold leading-snug">
                    {review.title}
                  </h3>
                ) : null}
                <blockquote className="mt-2 text-sm leading-6 text-muted-foreground">
                  “{review.body}”
                </blockquote>
                <p className="mt-4 text-sm font-semibold">
                  {review.buyer?.name ?? "Buyer"}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    on {review.product?.name ?? "your product"} ·{" "}
                    {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
                      new Date(review.createdAt),
                    )}
                  </span>
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="status">
              Page {data.reviews.page} of {data.reviews.totalPages} · {data.reviews.total} reviews
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page <= 1 || loading}
                onClick={() => setPage((v) => Math.max(1, v - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= data.reviews.totalPages || loading}
                onClick={() => setPage((v) => v + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </Container>
  );
}
