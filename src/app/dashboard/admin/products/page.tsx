"use client";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { formatNumber } from "@/lib/format";

import { Archive, Check, CircleAlert, Sparkles, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  approveProduct,
  archiveProduct,
  deleteAdminProduct,
  fetchAdminProducts,
  rejectProduct,
} from "@/lib/admin-api";
import { reviewProductWithAi, type ModerationReviewResult } from "@/lib/ai-recommendations-api";
import type { PaginatedResult } from "@/lib/server-api";
import type { ProductCardData } from "@/components/product/product-card";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  Approved: "border-transparent bg-accent text-accent-foreground",
  Pending: "border-transparent bg-secondary text-secondary-foreground",
  Rejected: "border-transparent bg-destructive/10 text-destructive",
  Archived: "border-transparent bg-muted text-muted-foreground",
};

export default function AdminProductsPage() {
  const [result, setResult] = useState<PaginatedResult<ProductCardData> | null>(null);
  const [status, setStatus] = useState("Pending");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const [aiReviewingId, setAiReviewingId] = useState<string | null>(null);
  const [aiReviews, setAiReviews] = useState<Record<string, ModerationReviewResult>>({});
  const [aiErrors, setAiErrors] = useState<Record<string, string>>({});

  async function handleAiReview(product: ProductCardData) {
    setAiReviewingId(product.id);
    setAiErrors((current) => ({ ...current, [product.id]: "" }));
    try {
      const review = await reviewProductWithAi(product.id);
      setAiReviews((current) => ({ ...current, [product.id]: review }));
    } catch (reviewError) {
      setAiErrors((current) => ({
        ...current,
        [product.id]:
          reviewError instanceof Error ? reviewError.message : "AI review is unavailable.",
      }));
    } finally {
      setAiReviewingId(null);
    }
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await fetchAdminProducts({ status, search, page, limit: 10 }));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Products could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function runAction(
    product: ProductCardData,
    action: () => Promise<unknown>,
    success: string,
  ) {
    setActingId(product.id);
    try {
      await action();
      toast.success(success, { description: product.name });
      await load();
    } catch (actionError) {
      toast.error("Action failed", {
        description: actionError instanceof Error ? actionError.message : "Please try again.",
      });
    } finally {
      setActingId(null);
    }
  }

  async function handleReject(event: FormEvent<HTMLFormElement>, product: ProductCardData) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 3) {
      toast.error("Rejection reason required", {
        description: "Tell the seller what to fix (at least 3 characters).",
      });
      return;
    }
    await runAction(product, () => rejectProduct(product.id, trimmed), "Product rejected");
    setRejectingId(null);
    setReason("");
  }

  async function handleDelete(product: ProductCardData) {
    if (!window.confirm(`Permanently delete “${product.name}”?`)) return;
    await runAction(product, () => deleteAdminProduct(product.id), "Product deleted");
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Products</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Moderate the catalogue: approve, reject with a reason, archive, or delete listings.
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
          <Label htmlFor="admin-products-status">Status</Label>
          <Select
            id="admin-products-status"
            className="w-44"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Archived">Archived</option>
          </Select>
        </div>
        <div className="grid flex-1 gap-2 sm:max-w-xs">
          <Label htmlFor="admin-products-search">Search name</Label>
          <Input
            id="admin-products-search"
            type="search"
            value={searchInput}
            placeholder="Product name…"
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {loading ? (
        <div role="status" className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <span className="sr-only">Loading products…</span>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorState
            title="Products unavailable"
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
          <EmptyState title="No products found" description="Nothing matches this filter yet." />
        </div>
      ) : (
        <>
          <ul className="mt-8 space-y-4">
            {result.items.map((product) => (
              <li
                key={product.id}
                className="rounded-lg border border-border bg-card p-5 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-4">
                    {product.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.thumbnailUrl}
                        alt={product.name}
                        loading="lazy"
                        className="size-14 shrink-0 rounded-md object-cover"
                        decoding="async"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="inline-flex size-14 shrink-0 items-center justify-center rounded-md bg-secondary font-display font-bold text-muted-foreground"
                      >
                        {product.name.slice(0, 1)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-bold">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {typeof product.category === "object" && product.category?.name
                          ? product.category.name
                          : ""}
                        {product.seller?.name ? ` · by ${product.seller.name}` : ""}
                        {` · ${formatNumber(product.totalSales ?? 0)} sales`}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn("border-transparent", statusStyles[product.status ?? ""] ?? "")}
                  >
                    {product.status}
                  </Badge>
                </div>

                {product.status === "Rejected" && product.rejectionReason ? (
                  <p className="mt-3 flex items-start gap-1.5 text-sm text-destructive">
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    Rejected: {product.rejectionReason}
                  </p>
                ) : null}

                {rejectingId === product.id ? (
                  <form
                    onSubmit={(event) => void handleReject(event, product)}
                    className="mt-4 space-y-3"
                  >
                    <div className="grid gap-2">
                      <Label htmlFor={`reject-reason-${product.id}`}>
                        Rejection reason (required)
                      </Label>
                      <Textarea
                        id={`reject-reason-${product.id}`}
                        value={reason}
                        autoFocus
                        placeholder="What must the seller fix before resubmitting?"
                        onChange={(event) => setReason(event.target.value)}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="submit"
                        variant="outline"
                        className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        loading={actingId === product.id}
                        disabled={actingId === product.id}
                      >
                        Confirm rejection
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={actingId === product.id}
                        onClick={() => {
                          setRejectingId(null);
                          setReason("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.status === "Pending" ? (
                      <>
                        <Button
                          size="sm"
                          loading={actingId === product.id}
                          disabled={actingId === product.id}
                          onClick={() =>
                            void runAction(
                              product,
                              () => approveProduct(product.id),
                              "Product approved",
                            )
                          }
                        >
                          <Check className="size-4" aria-hidden="true" />
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          disabled={actingId === product.id}
                          onClick={() => {
                            setRejectingId(product.id);
                            setReason("");
                          }}
                        >
                          <X className="size-4" aria-hidden="true" />
                          Reject
                        </Button>
                      </>
                    ) : null}
                    {product.status !== "Archived" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={actingId === product.id}
                        onClick={() =>
                          void runAction(
                            product,
                            () => archiveProduct(product.id),
                            "Product archived",
                          )
                        }
                      >
                        <Archive className="size-4" aria-hidden="true" />
                        Archive
                      </Button>
                    ) : null}
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      loading={actingId === product.id}
                      disabled={actingId === product.id}
                      onClick={() => void handleDelete(product)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>

          <PaginationControls
            page={result.page}
            totalPages={result.totalPages}
            total={result.total}
            label="products"
            loading={loading}
            onPageChange={setPage}
          />
        </>
      )}
    </Container>
  );
}
