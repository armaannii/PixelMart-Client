"use client";

import { ShieldAlert, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/lib/auth-client";
import {
  listAdminReviews,
  moderateReview,
  removeReviewByAdmin,
  type ReviewSummary,
} from "@/lib/reviews-api";
import { fetchCurrentUser } from "@/lib/seller-applications-api";
import type { PaginatedResult } from "@/lib/server-api";
import { cn } from "@/lib/utils";

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

export default function AdminReviewsPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [result, setResult] = useState<PaginatedResult<ReviewSummary> | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingMode, setActingMode] = useState<{ id: string; mode: "hide" | "delete" } | null>(
    null,
  );
  const [reason, setReason] = useState("");
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await listAdminReviews({ status: statusFilter, search, page }));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Reviews could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace("/login?returnTo=%2Fadmin%2Freviews");
      return;
    }
    if (!session?.user) return;
    let cancelled = false;
    (async () => {
      try {
        const current = await fetchCurrentUser();
        if (!cancelled) setIsAdmin(current.role === "Admin");
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, session?.user, sessionPending]);

  useEffect(() => {
    if (isAdmin) {
      void load();
    }
  }, [isAdmin, load]);

  async function handlePublish(review: ReviewSummary) {
    setActing(true);
    try {
      await moderateReview(review.id, "publish");
      toast.success("Review published", { description: review.product?.name ?? undefined });
      await load();
    } catch (publishError) {
      toast.error("Could not publish review", {
        description: publishError instanceof Error ? publishError.message : "Please try again.",
      });
    } finally {
      setActing(false);
    }
  }

  async function handleModerateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!actingMode) return;
    const trimmed = reason.trim();
    if (trimmed.length < 3) {
      toast.error("Reason required", {
        description: "Moderation actions need a reason of at least 3 characters.",
      });
      return;
    }
    setActing(true);
    try {
      if (actingMode.mode === "delete") {
        await removeReviewByAdmin(actingMode.id, trimmed);
        toast.success("Review removed");
      } else {
        await moderateReview(actingMode.id, "hide", trimmed);
        toast.success("Review hidden");
      }
      setActingMode(null);
      setReason("");
      await load();
    } catch (moderateError) {
      toast.error("Moderation failed", {
        description: moderateError instanceof Error ? moderateError.message : "Please try again.",
      });
    } finally {
      setActing(false);
    }
  }

  if (sessionPending || isAdmin === null) {
    return (
      <Container className="py-10 sm:py-14">
        <div role="status" className="mx-auto max-w-4xl space-y-4">
          <span className="sr-only">Checking admin access…</span>
          <Skeleton className="h-10 w-64" aria-hidden="true" />
          <TextBlockSkeleton lines={5} />
        </div>
      </Container>
    );
  }

  if (!isAdmin) {
    return (
      <Container className="py-10 sm:py-14">
        <div className="mx-auto max-w-2xl">
          <ErrorState
            icon={ShieldAlert}
            title="Admins only"
            description="Review moderation is restricted to Admin accounts."
            action={
              <Button variant="outline" asChild>
                <Link href="/">Back to marketplace</Link>
              </Button>
            }
          />
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        Review moderation
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Hide or remove reviews with a recorded reason. Hidden reviews no longer count toward product
        ratings.
      </p>

      <form
        className="mt-8 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="admin-review-status">Status</Label>
          <Select
            id="admin-review-status"
            className="w-44"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All reviews</option>
            <option value="published">Published</option>
            <option value="hidden">Hidden</option>
          </Select>
        </div>
        <div className="grid flex-1 gap-2 sm:max-w-xs">
          <Label htmlFor="admin-review-search">Search title or body</Label>
          <Input
            id="admin-review-search"
            type="search"
            value={searchInput}
            placeholder="Keywords…"
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {loading ? (
        <div role="status" className="mt-8">
          <span className="sr-only">Loading reviews…</span>
          <TextBlockSkeleton lines={6} />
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
      ) : !result || result.items.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No reviews found" description="Nothing matches this filter yet." />
        </div>
      ) : (
        <>
          <ul className="mt-8 space-y-5">
            {result.items.map((review) => (
              <li
                key={review.id}
                className="rounded-lg border border-border bg-card p-6 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 font-semibold">
                      {review.title ?? "Untitled review"}
                      <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="size-4 fill-coral text-coral" aria-hidden="true" />
                        {review.rating}/5
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {review.buyer?.name ?? "Buyer"} · on {review.product?.name ?? "a product"} ·{" "}
                      {formatDate(review.createdAt)}
                      {review.verifiedPurchase ? " · Verified purchase" : ""}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "border-transparent capitalize",
                      review.status === "published"
                        ? "bg-accent text-accent-foreground"
                        : "bg-destructive/10 text-destructive",
                    )}
                  >
                    {review.status}
                  </Badge>
                </div>

                <blockquote className="mt-3 text-sm leading-6 text-muted-foreground">
                  “{review.body}”
                </blockquote>

                {review.status === "hidden" && review.moderationReason ? (
                  <p className="mt-3 rounded-md bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
                    Hidden: {review.moderationReason}
                  </p>
                ) : null}

                {actingMode?.id === review.id ? (
                  <form onSubmit={handleModerateSubmit} className="mt-4 space-y-3">
                    <div className="grid gap-2">
                      <Label htmlFor={`moderate-reason-${review.id}`}>
                        Reason (required) — {actingMode.mode === "delete" ? "removing" : "hiding"}{" "}
                        this review
                      </Label>
                      <Textarea
                        id={`moderate-reason-${review.id}`}
                        value={reason}
                        autoFocus
                        placeholder="Recorded for the seller and buyer…"
                        onChange={(event) => setReason(event.target.value)}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="submit"
                        variant="outline"
                        className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        loading={acting}
                        disabled={acting}
                      >
                        Confirm {actingMode.mode === "delete" ? "removal" : "hide"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={acting}
                        onClick={() => {
                          setActingMode(null);
                          setReason("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {review.status === "published" ? (
                      <>
                        <Button
                          variant="outline"
                          disabled={acting}
                          onClick={() => {
                            setActingMode({ id: review.id, mode: "hide" });
                            setReason("");
                          }}
                        >
                          Hide review
                        </Button>
                        <Button
                          variant="outline"
                          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          disabled={acting}
                          onClick={() => {
                            setActingMode({ id: review.id, mode: "delete" });
                            setReason("");
                          }}
                        >
                          Remove review
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="outline"
                        loading={acting}
                        disabled={acting}
                        onClick={() => void handlePublish(review)}
                      >
                        Publish again
                      </Button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="status">
              Page {result.page} of {result.totalPages} · {result.total} reviews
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
                disabled={page >= result.totalPages || loading}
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
