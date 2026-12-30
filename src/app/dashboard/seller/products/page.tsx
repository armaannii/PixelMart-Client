"use client";

import { CircleAlert, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { deleteSellerProduct, fetchSellerProducts } from "@/lib/seller-dashboard-api";
import type { PaginatedResult } from "@/lib/server-api";
import type { ProductCardData } from "@/components/product/product-card";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  Approved: "border-transparent bg-accent text-accent-foreground",
  Pending: "border-transparent bg-secondary text-secondary-foreground",
  Rejected: "border-transparent bg-destructive/10 text-destructive",
  Archived: "border-transparent bg-muted text-muted-foreground",
};

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export default function MyProductsPage() {
  const [result, setResult] = useState<PaginatedResult<ProductCardData> | null>(null);
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await fetchSellerProducts({ status, search, page, limit: 10 }));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Products could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDelete(product: ProductCardData) {
    const confirmed = window.confirm(
      `Delete “${product.name}”? This permanently removes the listing.`,
    );
    if (!confirmed) return;
    setDeletingId(product.id);
    try {
      await deleteSellerProduct(product.id);
      toast.success("Product deleted", { description: product.name });
      await load();
    } catch (deleteError) {
      toast.error("Could not delete product", {
        description: deleteError instanceof Error ? deleteError.message : "Please try again.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            My products
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Manage your catalogue. Approved products are public; important edits go back for
            re-approval.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/seller/products/new">
            <Plus className="size-4" aria-hidden="true" />
            Add product
          </Link>
        </Button>
      </div>

      <form
        className="mt-8 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="my-products-status">Status</Label>
          <Select
            id="my-products-status"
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
          <Label htmlFor="my-products-search">Search your products</Label>
          <Input
            id="my-products-search"
            type="search"
            value={searchInput}
            placeholder="Product name…"
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      {loading ? (
        <div role="status" className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <span className="sr-only">Loading your products…</span>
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
          <EmptyState
            title="No products found"
            description="You have no products matching this view yet. Add your first product to get started."
            action={
              <Button asChild>
                <Link href="/dashboard/seller/products/new">Add product</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <ul className="mt-8 space-y-4">
            {result.items.map((product) => (
              <li
                key={product.id}
                className="rounded-lg border border-border bg-card p-4 shadow-card sm:p-5"
              >
                <div className="flex flex-wrap items-center gap-4">
                  <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-md bg-secondary">
                    {product.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.thumbnailUrl}
                        alt={product.name}
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-full items-center justify-center bg-gradient-to-br from-primary/80 to-charcoal font-display text-xs font-bold text-white"
                      >
                        {product.name.slice(0, 1)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-bold">{product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {typeof product.category === "object" && product.category?.name
                        ? product.category.name
                        : "Digital product"}
                      {" · "}
                      {formatPrice(
                        product.effectivePrice ?? product.discountPrice ?? product.price,
                      )}
                      {" · "}
                      {(product.totalSales ?? 0).toLocaleString()} sales
                      {product.rating ? ` · ${product.rating.toFixed(1)} rating` : ""}
                    </p>
                    {product.status === "Rejected" && product.rejectionReason ? (
                      <p className="mt-2 flex items-start gap-1.5 text-sm text-destructive">
                        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        Rejected: {product.rejectionReason}
                      </p>
                    ) : null}
                  </div>
                  <Badge
                    variant="outline"
                    className={cn("border-transparent", statusStyles[product.status ?? ""] ?? "")}
                  >
                    {product.status}
                  </Badge>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link
                        href={`/dashboard/seller/products/${product.id}/edit`}
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                        Edit
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      loading={deletingId === product.id}
                      disabled={deletingId === product.id}
                      onClick={() => void handleDelete(product)}
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="status">
              Page {result.page} of {result.totalPages} · {result.total} products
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
