"use client";

import { BadgeCheck, Pencil, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { FieldError, FormError } from "@/components/auth/auth-shell";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { fetchEligibleProducts, type EligibleProduct } from "@/lib/buyer-dashboard-api";
import {
  createReview,
  deleteReview,
  fetchMyReviews,
  updateReview,
  type ReviewSummary,
} from "@/lib/reviews-api";
import { cn } from "@/lib/utils";

function Stars({ rating, size = "size-4" }: { rating: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            size,
            index < rating ? "fill-coral text-coral" : "fill-muted text-muted-foreground/50",
          )}
        />
      ))}
    </span>
  );
}

function RatingInput({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((stars) => (
        <button
          key={stars}
          type="button"
          role="radio"
          aria-checked={value === stars}
          aria-label={`${stars} star${stars === 1 ? "" : "s"}`}
          disabled={disabled}
          onClick={() => onChange(stars)}
          className="rounded-sm p-1 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:scale-110 disabled:opacity-50"
        >
          <Star
            aria-hidden="true"
            className={cn(
              "size-6",
              stars <= value ? "fill-coral text-coral" : "text-muted-foreground/50",
            )}
          />
        </button>
      ))}
      <span className="ml-2 text-sm font-medium text-muted-foreground" aria-live="polite">
        {value ? `${value} of 5` : "Select a rating"}
      </span>
    </div>
  );
}

function ReviewForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  busy,
}: {
  initial?: ReviewSummary;
  submitLabel: string;
  onSubmit: (input: { rating: number; title?: string; body: string }) => Promise<void>;
  onCancel?: () => void;
  busy: boolean;
}) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (rating < 1) nextErrors.rating = "Choose a star rating.";
    if (body.trim().length < 3) nextErrors.body = "Write at least a short review.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    await onSubmit({ rating, title: title.trim() || undefined, body: body.trim() });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
      <div className="grid gap-2">
        <span id="review-rating-label" className="text-sm font-medium">
          Your rating
        </span>
        <RatingInput value={rating} onChange={setRating} disabled={busy} />
        <FieldError id="review-rating-error" message={errors.rating} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="review-form-title">
          Title <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="review-form-title"
          value={title}
          disabled={busy}
          maxLength={120}
          placeholder="Sum it up in a line"
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="review-form-body">Review</Label>
        <Textarea
          id="review-form-body"
          rows={4}
          value={body}
          disabled={busy}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? "review-form-body-error" : undefined}
          placeholder="How was the quality, documentation, and delivery?"
          onChange={(event) => setBody(event.target.value)}
        />
        <FieldError id="review-form-body-error" message={errors.body} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy} disabled={busy}>
          {submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}

export default function BuyerReviewsPage() {
  const [myReviews, setMyReviews] = useState<ReviewSummary[]>([]);
  const [eligible, setEligible] = useState<EligibleProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviewingProductId, setReviewingProductId] = useState<string | null>(null);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | undefined>();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [reviewsResult, eligibleResult] = await Promise.all([
        fetchMyReviews(),
        fetchEligibleProducts(),
      ]);
      setMyReviews(reviewsResult);
      setEligible(eligibleResult);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Reviews could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(
    product: EligibleProduct,
    input: { rating: number; title?: string; body: string },
  ) {
    setBusyId(product.productId);
    setFormError(undefined);
    try {
      const created = await createReview({
        productId: product.productId,
        rating: input.rating,
        title: input.title,
        body: input.body,
      });
      setMyReviews((current) => [created, ...current]);
      setEligible((current) => current.filter((item) => item.productId !== product.productId));
      setReviewingProductId(null);
      toast.success("Review published", { description: product.name ?? undefined });
    } catch (createError) {
      const message =
        createError instanceof Error ? createError.message : "Could not publish your review.";
      setFormError(message);
      toast.error("Could not publish review", { description: message });
    } finally {
      setBusyId(null);
    }
  }

  async function handleUpdate(
    review: ReviewSummary,
    input: { rating: number; title?: string; body: string },
  ) {
    setBusyId(review.id);
    setFormError(undefined);
    try {
      const updated = await updateReview(review.id, input);
      setMyReviews((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setEditingReviewId(null);
      toast.success("Review updated");
    } catch (updateError) {
      const message =
        updateError instanceof Error ? updateError.message : "Could not update your review.";
      setFormError(message);
      toast.error("Could not update review", { description: message });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(review: ReviewSummary) {
    if (!window.confirm("Delete your review? This cannot be undone.")) return;
    setBusyId(review.id);
    try {
      await deleteReview(review.id);
      setMyReviews((current) => current.filter((item) => item.id !== review.id));
      setEditingReviewId(null);
      toast.success("Review deleted");
      await load();
    } catch (deleteError) {
      toast.error("Could not delete review", {
        description: deleteError instanceof Error ? deleteError.message : "Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <Container className="py-8 sm:py-10">
        <div role="status" className="space-y-4">
          <span className="sr-only">Loading your reviews…</span>
          <Skeleton className="h-40 w-full" aria-hidden="true" />
          <TextBlockSkeleton lines={4} />
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-8 sm:py-10">
        <ErrorState
          title="Reviews unavailable"
          description={error}
          action={
            <Button variant="outline" onClick={() => void load()}>
              Try again
            </Button>
          }
        />
      </Container>
    );
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        My reviews
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Review products you have actually bought, and manage reviews you have written.
      </p>

      <FormError message={formError} />

      <section aria-labelledby="eligible-heading" className="mt-10">
        <h2 id="eligible-heading" className="font-display text-xl font-extrabold tracking-tight">
          Eligible to review
        </h2>
        {eligible.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="Nothing waiting for a review"
              description="Products you have purchased and not yet reviewed will appear here."
              action={
                <Button size="sm" variant="outline" asChild>
                  <Link href="/explore">Explore products</Link>
                </Button>
              }
            />
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {eligible.map((product) => (
              <li
                key={product.productId}
                className="rounded-lg border border-border bg-card p-5 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {product.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.thumbnailUrl}
                        alt={product.name ?? "Product"}
                        loading="lazy"
                        className="size-12 shrink-0 rounded-md object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="inline-flex size-12 shrink-0 items-center justify-center rounded-md bg-secondary font-display font-bold text-muted-foreground"
                      >
                        {(product.name ?? "?").slice(0, 1)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-display font-bold">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Purchased in order {product.orderNumber}
                        {product.sellerName ? ` · by ${product.sellerName}` : ""}
                      </p>
                    </div>
                  </div>
                  {reviewingProductId !== product.productId ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setReviewingProductId(product.productId)}
                    >
                      <Star className="size-4" aria-hidden="true" />
                      Write review
                    </Button>
                  ) : null}
                </div>
                {reviewingProductId === product.productId ? (
                  <ReviewForm
                    submitLabel="Publish review"
                    busy={busyId === product.productId}
                    onCancel={() => setReviewingProductId(null)}
                    onSubmit={(input) => handleCreate(product, input)}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="my-reviews-heading" className="mt-12">
        <h2 id="my-reviews-heading" className="font-display text-xl font-extrabold tracking-tight">
          Your reviews
        </h2>
        {myReviews.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No reviews yet"
              description="Reviews you publish will appear here, where you can edit or delete them."
            />
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {myReviews.map((review) => (
              <li
                key={review.id}
                className="rounded-lg border border-border bg-card p-6 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold">
                      {review.product?.name ?? "Product"}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      <Stars rating={review.rating} />
                      {review.verifiedPurchase ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-foreground">
                          <BadgeCheck className="size-3.5" aria-hidden="true" />
                          Verified purchase
                        </span>
                      ) : null}
                      <span>
                        {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
                          new Date(review.createdAt),
                        )}
                      </span>
                      {review.status !== "published" ? (
                        <span className="font-semibold text-destructive">
                          Hidden{review.moderationReason ? `: ${review.moderationReason}` : ""}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  {editingReviewId !== review.id ? (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={review.status !== "published"}
                        onClick={() => setEditingReviewId(review.id)}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        loading={busyId === review.id}
                        disabled={busyId === review.id}
                        onClick={() => void handleDelete(review)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  ) : null}
                </div>

                {review.title ? (
                  <h3 className="mt-3 font-display font-bold">{review.title}</h3>
                ) : null}
                <blockquote className="mt-2 text-sm leading-6 text-muted-foreground">
                  “{review.body}”
                </blockquote>

                {editingReviewId === review.id ? (
                  <ReviewForm
                    initial={review}
                    submitLabel="Save review"
                    busy={busyId === review.id}
                    onCancel={() => setEditingReviewId(null)}
                    onSubmit={(input) => handleUpdate(review, input)}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}
