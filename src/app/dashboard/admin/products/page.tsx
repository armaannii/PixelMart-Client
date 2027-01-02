"use client";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";

import { Archive, Check, CircleAlert, Eye, EyeOff, Sparkles, Trash2, X } from "lucide-react";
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
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

                {expandedId === product.id ? (
                  <div className="mt-4 space-y-4 rounded-md border border-border bg-secondary/25 p-4 text-sm">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Pricing
                        </p>
                        <p className="mt-1 font-semibold">
                          {formatPrice(product.effectivePrice ?? product.price)}
                          {product.discountPrice != null ? (
                            <span className="ml-2 text-xs font-normal text-muted-foreground line-through">
                              {formatPrice(product.price)}
                            </span>
                          ) : null}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Category &amp; Slug
                        </p>
                        <p className="mt-1">
                          {typeof product.category === "object" && product.category?.name
                            ? product.category.name
                            : "Uncategorized"}
                          <span className="ml-1.5 text-xs text-muted-foreground">
                            ({product.slug})
                          </span>
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Seller
                        </p>
                        <p className="mt-1">
                          {product.seller?.name ?? "Unknown"}
                          {product.seller?.verified ? " · Verified" : ""}
                          {product.seller?.email ? (
                            <span className="block text-xs text-muted-foreground">
                              {product.seller.email}
                            </span>
                          ) : null}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Deliverable Specification
                        </p>
                        <p className="mt-1">
                          {product.digitalFile?.fileName ? (
                            <>
                              <span className="font-medium">{product.digitalFile.fileName}</span>
                              {product.digitalFile.fileType ? (
                                <span className="block text-xs text-muted-foreground">
                                  {product.digitalFile.fileType}
                                  {typeof product.digitalFile.fileSize === "number"
                                    ? ` · ${(product.digitalFile.fileSize / 1024).toFixed(1)} KB`
                                    : ""}
                                </span>
                              ) : null}
                            </>
                          ) : (
                            <span className="text-destructive">No digital file attached</span>
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Submitted
                        </p>
                        <p className="mt-1">
                          {product.createdAt ? formatDate(product.createdAt) : "—"}
                        </p>
                      </div>
                      {product.tags && product.tags.length > 0 ? (
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Tags
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {product.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Description
                      </p>
                      <p className="mt-1 whitespace-pre-line leading-6 text-foreground">
                        {product.description || "No description provided."}
                      </p>
                    </div>

                    {product.thumbnailUrl ||
                    (product.previewImages && product.previewImages.length > 0) ? (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Media ({(product.thumbnailUrl ? 1 : 0) + (product.previewImages?.length ?? 0)})
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {product.thumbnailUrl ? (
                            <a
                              href={product.thumbnailUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="group overflow-hidden rounded-md border border-border bg-card"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={product.thumbnailUrl}
                                alt={`${product.name} thumbnail`}
                                className="aspect-[4/3] w-full object-cover"
                              />
                              <span className="block px-2 py-1 text-xs text-muted-foreground">
                                Thumbnail
                              </span>
                            </a>
                          ) : null}
                          {product.previewImages?.map((imageUrl, index) => (
                            <a
                              key={`${imageUrl}-${index}`}
                              href={imageUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="overflow-hidden rounded-md border border-border bg-card"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={imageUrl}
                                alt={`${product.name} preview ${index + 1}`}
                                className="aspect-[4/3] w-full object-cover"
                              />
                              <span className="block px-2 py-1 text-xs text-muted-foreground">
                                Preview {index + 1}
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {aiErrors[product.id] ? (
                  <p className="mt-3 text-sm text-destructive">{aiErrors[product.id]}</p>
                ) : null}

                {aiReviews[product.id] ? (
                  <div className="mt-4 rounded-md border border-border bg-secondary/40 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <Sparkles className="size-4 text-primary" aria-hidden="true" />
                        AI moderation review (advisory only)
                      </p>
                      <Badge variant="outline">
                        Risk: {aiReviews[product.id].riskLevel} ·{" "}
                        {aiReviews[product.id].recommendation.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="mt-2 text-muted-foreground">
                      {aiReviews[product.id].explanation}
                    </p>
                    {aiReviews[product.id].flags.length > 0 ? (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                        {aiReviews[product.id].flags.map((flag) => (
                          <li key={flag}>{flag}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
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
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setExpandedId((current) => (current === product.id ? null : product.id))
                      }
                    >
                      {expandedId === product.id ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                      {expandedId === product.id ? "Hide Details" : "View Details"}
                    </Button>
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
                        <Button
                          variant="outline"
                          size="sm"
                          loading={aiReviewingId === product.id}
                          disabled={aiReviewingId === product.id || actingId === product.id}
                          onClick={() => void handleAiReview(product)}
                        >
                          <Sparkles className="size-4" aria-hidden="true" />
                          AI review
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
                      loading={aiReviewingId === product.id}
                      disabled={aiReviewingId === product.id}
                      onClick={() => void handleAiReview(product)}
                    >
                      <Sparkles className="size-4" aria-hidden="true" />
                      AI review
                    </Button>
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

                {aiErrors[product.id] ? (
                  <p role="alert" className="mt-3 text-sm font-medium text-destructive">
                    AI review unavailable: {aiErrors[product.id]}
                  </p>
                ) : null}
                {aiReviews[product.id] ? (
                  <div className="mt-4 rounded-md bg-accent/50 p-4" aria-live="polite">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <Sparkles className="size-4 text-primary" aria-hidden="true" />
                      AI moderation review — advisory only
                      <Badge
                        variant="outline"
                        className={cn(
                          "border-transparent capitalize",
                          aiReviews[product.id].riskLevel === "high"
                            ? "bg-destructive/10 text-destructive"
                            : aiReviews[product.id].riskLevel === "medium"
                              ? "bg-secondary text-secondary-foreground"
                              : "bg-accent text-accent-foreground",
                        )}
                      >
                        {aiReviews[product.id].riskLevel} risk
                      </Badge>
                    </p>
                    <p className="mt-2 text-sm leading-6">
                      {aiReviews[product.id].explanation}
                    </p>
                    {aiReviews[product.id].flags.length > 0 ? (
                      <ul className="mt-2 list-inside list-disc space-y-1 text-sm leading-6">
                        {aiReviews[product.id].flags.map((flag) => (
                          <li key={flag}>{flag}</li>
                        ))}
                      </ul>
                    ) : null}
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      Suggestion:{" "}
                      {aiReviews[product.id].recommendation.replaceAll("_", " ")}. The AI never
                      approves or rejects listings — you make the final decision above.
                    </p>
                  </div>
                ) : null}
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
