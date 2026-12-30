import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { Suspense } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { fetchApiData, type PublicReview } from "@/lib/server-api";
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

async function ReviewsContent() {
  const reviews = await fetchApiData<PublicReview[]>("/reviews?limit=4");

  if (reviews === null) {
    return (
      <ErrorState
        title="Reviews unavailable"
        description="Buyer reviews could not be loaded. Please try again."
        action={
          <Button variant="outline" asChild>
            <Link href="/">Try again</Link>
          </Button>
        }
      />
    );
  }

  if (reviews.length === 0) {
    return (
      <EmptyState
        title="No reviews yet"
        description="Verified buyer reviews will appear here once products are purchased and reviewed."
      />
    );
  }

  return (
    <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {reviews.map((review) => (
        <li
          key={review.id}
          className="flex h-full flex-col rounded-lg border border-border bg-card p-6 shadow-card"
        >
          <Stars rating={review.rating} />
          <span className="sr-only">Rated {review.rating} out of 5.</span>
          {review.title ? (
            <h3 className="mt-3 font-display text-base font-bold leading-snug">{review.title}</h3>
          ) : null}
          <blockquote className="mt-2 line-clamp-4 text-sm leading-6 text-muted-foreground">
            “{review.body}”
          </blockquote>
          <footer className="mt-auto pt-5">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              {review.buyer?.name ?? "Verified buyer"}
              {review.verifiedPurchase ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-foreground">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  Verified purchase
                </span>
              ) : null}
            </p>
            {review.product?.name ? (
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                on {review.product.name}
              </p>
            ) : null}
          </footer>
        </li>
      ))}
    </ul>
  );
}

export function ReviewsSection() {
  return (
    <section className="border-t border-border">
      <Container className="py-16 sm:py-20">
        <SectionHeading
          title="What buyers say"
          description="Reviews from real purchases on PixelMart — verified where the badge shows."
        />
        <Reveal>
          <Suspense
            fallback={
              <div role="status" className="mt-10">
                <span className="sr-only">Loading reviews…</span>
                <TextBlockSkeleton lines={4} />
              </div>
            }
          >
            <ReviewsContent />
          </Suspense>
        </Reveal>
      </Container>
    </section>
  );
}
