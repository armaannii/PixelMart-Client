"use client";

import { BadgeCheck, Pencil, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { FieldError, FormError } from "@/components/auth/auth-shell";
import { EmptyState } from "@/components/feedback/empty-state";
import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/lib/auth-client";
import {
  createReview,
  deleteReview,
  fetchReviewEligibility,
  updateReview,
  type ReviewEligibility,
} from "@/lib/reviews-api";
import type { PublicReview } from "@/lib/server-api";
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
              "size-6 transition-colors",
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

export function ProductReviews({
  productId,
  productSlug,
  initialReviews,
}: {
  productId: string;
  productSlug: string;
  initialReviews: PublicReview[];
}) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [reviews, setReviews] = useState<PublicReview[]>(initialReviews);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [loadingEligibility, setLoadingEligibility] = useState(true);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editing, setEditing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setReviews(initialReviews);
  }, [initialReviews]);

  useEffect(() => {
    if (!session?.user) {
      setEligibility(null);
      setLoadingEligibility(false);
      return;
    }
    let cancelled = false;
    setLoadingEligibility(true);
    (async () => {
      try {
        const result = await fetchReviewEligibility(productId);
        if (!cancelled) {
          setEligibility(result);
          if (result.existingReview) {
            setRating(result.existingReview.rating);
            setTitle(result.existingReview.title ?? "");
            setBody(result.existingReview.body);
          }
        }
      } catch {
        if (!cancelled) setEligibility(null);
      } finally {
        if (!cancelled) setLoadingEligibility(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId, session?.user]);

  const ownReview = eligibility?.existingReview ?? null;

  const loginHref = `/login?returnTo=${encodeURIComponent(`/products/${productSlug}`)}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (rating < 1) errors.rating = "Choose a star rating.";
    if (body.trim().length < 3) errors.body = "Write at least a short review.";
    setFieldErrors(errors);
    setFormError(undefined);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      if (editing && ownReview) {
        const updated = await updateReview(ownReview.id, {
          rating,
          title: title.trim() || undefined,
          body: body.trim(),
        });
        setReviews((current) => current.map((r) => (r.id === updated.id ? updated : r)));
        setEligibility((current) => (current ? { ...current, existingReview: updated } : current));
        setEditing(false);
        toast.success("Review updated");
      } else {
        const created = await createReview({
          productId,
          rating,
          title: title.trim() || undefined,
          body: body.trim(),
        });
        setReviews((current) => [created, ...current]);
        setEligibility((current) =>
          current ? { ...current, existingReview: created, canReview: false } : current,
        );
        toast.success("Review published", { description: "Thanks for helping other buyers." });
      }
      router.refresh();
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : "Could not save your review.";
      setFormError(message);
      toast.error("Could not save review", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!ownReview) return;
    if (!window.confirm("Delete your review? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await deleteReview(ownReview.id);
      setReviews((current) => current.filter((r) => r.id !== ownReview.id));
      setEligibility((current) =>
        current
          ? { ...current, existingReview: null, canReview: current.verifiedPurchase }
          : current,
      );
      setRating(0);
      setTitle("");
      setBody("");
      setEditing(false);
      toast.success("Review deleted");
      router.refresh();
    } catch (deleteError) {
      toast.error("Could not delete review", {
        description: deleteError instanceof Error ? deleteError.message : "Please try again.",
      });
    } finally {
      setDeleting(false);
    }
  }

  const showForm =
    !sessionPending &&
    Boolean(session?.user) &&
    eligibility &&
    (eligibility.canReview || (ownReview && editing));

  return (
    <div>
      {reviews.length === 0 && !showForm ? (
        <div className="mt-6">
          <EmptyState
            title="No reviews yet"
            description="Be the first verified buyer to review this product."
          />
        </div>
      ) : reviews.length > 0 ? (
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {reviews.map((review) => (
            <li
              key={review.id}
              className={cn(
                "rounded-lg border bg-card p-6 shadow-card",
                ownReview?.id === review.id ? "border-primary/50" : "border-border",
              )}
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
                {ownReview?.id === review.id ? (
                  <span className="text-xs font-semibold text-primary">Your review</span>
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
                  {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
                    new Date(review.createdAt),
                  )}
                </span>
              </p>
            </li>
          ))}
        </ul>
      ) : null}

      <section
        aria-labelledby="write-review-heading"
        className="mt-10 rounded-lg border border-border bg-card p-6 shadow-card"
      >
        <h3
          id="write-review-heading"
          className="font-display text-xl font-extrabold tracking-tight"
        >
          {ownReview && !editing ? "Your review" : "Write a review"}
        </h3>

        {sessionPending || loadingEligibility ? (
          <div role="status" className="mt-4 space-y-3">
            <span className="sr-only">Checking review eligibility…</span>
            <Skeleton className="h-10 w-48" aria-hidden="true" />
            <Skeleton className="h-24 w-full" aria-hidden="true" />
          </div>
        ) : !session?.user ? (
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            <Link href={loginHref} className="font-semibold text-primary hover:underline">
              Sign in
            </Link>{" "}
            to review this product. Only verified purchasers can leave reviews.
          </p>
        ) : eligibility?.isOwnProduct ? (
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            This is your product — sellers cannot review their own listings.
          </p>
        ) : eligibility && !eligibility.verifiedPurchase && !ownReview ? (
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Only verified purchasers can review this product. Buy it first, then come back to share
            your experience.
          </p>
        ) : ownReview && !editing ? (
          <div className="mt-3">
            <p className="text-sm text-muted-foreground">
              You rated this product {ownReview.rating} of 5. You can update or delete your review
              above.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setRating(ownReview.rating);
                  setTitle(ownReview.title ?? "");
                  setBody(ownReview.body);
                  setEditing(true);
                }}
              >
                <Pencil className="size-4" aria-hidden="true" />
                Edit review
              </Button>
              <Button
                variant="outline"
                className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                loading={deleting}
                disabled={deleting}
                onClick={() => void handleDelete()}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Delete review
              </Button>
            </div>
          </div>
        ) : showForm ? (
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <FormError message={formError} />
            <div className="grid gap-2">
              <span id="rating-label" className="text-sm font-medium">
                Your rating
              </span>
              <RatingInput value={rating} onChange={setRating} disabled={submitting} />
              <FieldError id="rating-error" message={fieldErrors.rating} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="review-title">
                Title <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="review-title"
                value={title}
                disabled={submitting}
                maxLength={120}
                placeholder="Sum it up in a line"
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="review-body">Review</Label>
              <Textarea
                id="review-body"
                rows={4}
                value={body}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.body)}
                aria-describedby={fieldErrors.body ? "review-body-error" : undefined}
                placeholder="How was the quality, documentation, and delivery?"
                onChange={(event) => setBody(event.target.value)}
              />
              <FieldError id="review-body-error" message={fieldErrors.body} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" loading={submitting} disabled={submitting}>
                {editing ? "Save review" : "Publish review"}
              </Button>
              {editing ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        ) : null}
      </section>
    </div>
  );
}
