"use client";

import { Scale, Star, Trophy, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { useCompare } from "@/components/compare/compare-provider";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { addToCart } from "@/lib/cart-api";
import { fetchCompareProducts, type CompareResult } from "@/lib/features-api";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/components/product/product-card";

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function effectivePrice(product: ProductCardData): number {
  return product.discountPrice ?? product.effectivePrice ?? product.price;
}

export default function ComparePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { ids, entries, remove, clear } = useCompare();
  const [result, setResult] = useState<CompareResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (ids.length === 0) {
      setResult(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setResult(await fetchCompareProducts(ids));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Comparison could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [ids]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAddToCart(product: ProductCardData) {
    if (!session?.user) {
      router.push(`/login?returnTo=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    setAddingId(product.id);
    try {
      await addToCart(product.id);
      toast.success("Added to cart", { description: product.name });
    } catch (addError) {
      const message = addError instanceof Error ? addError.message : "Could not add to cart.";
      if (message.includes("already in your cart")) {
        toast.info("Already in your cart", { description: product.name });
      } else {
        toast.error("Could not add to cart", { description: message });
      }
    } finally {
      setAddingId(null);
    }
  }

  const products = result?.products ?? [];
  const lowestPrice = products.length ? Math.min(...products.map(effectivePrice)) : null;
  const highestRating = products.length ? Math.max(...products.map((p) => p.rating ?? 0)) : null;

  const rows: Array<{
    label: string;
    render: (product: ProductCardData) => React.ReactNode;
    highlight?: (product: ProductCardData) => boolean;
  }> = [
    {
      label: "Price",
      highlight: (p) => effectivePrice(p) === lowestPrice,
      render: (p) => (
        <span className="font-display font-extrabold">
          {formatPrice(effectivePrice(p))}
          {p.discountPrice != null && p.discountPrice < p.price ? (
            <span className="ml-2 text-sm font-normal text-muted-foreground line-through">
              {formatPrice(p.price)}
            </span>
          ) : null}
        </span>
      ),
    },
    {
      label: "Rating",
      highlight: (p) => (p.rating ?? 0) === highestRating && (p.rating ?? 0) > 0,
      render: (p) => (
        <span className="inline-flex items-center gap-1.5">
          <Star className="size-4 fill-coral text-coral" aria-hidden="true" />
          {p.rating ? `${p.rating.toFixed(1)} (${p.reviewsCount ?? 0})` : "No ratings yet"}
        </span>
      ),
    },
    { label: "Total sales", render: (p) => `${(p.totalSales ?? 0).toLocaleString()}` },
    {
      label: "Category",
      render: (p) => (typeof p.category === "object" && p.category?.name ? p.category.name : "—"),
    },
    {
      label: "Seller",
      render: (p) =>
        p.seller?.name ? (
          <span className="inline-flex items-center gap-1">
            {p.seller.name}
            {p.seller.verified ? (
              <span className="text-xs font-semibold text-primary">Verified</span>
            ) : null}
          </span>
        ) : (
          "—"
        ),
    },
    { label: "File type", render: (p) => p.digitalFile?.fileType ?? "—" },
    {
      label: "File size",
      render: (p) => {
        const size = p.digitalFile?.fileSize;
        if (typeof size !== "number") return "—";
        return size < 1024 * 1024
          ? `${(size / 1024).toFixed(1)} KB`
          : `${(size / (1024 * 1024)).toFixed(1)} MB`;
      },
    },
    {
      label: "Tags",
      render: (p) =>
        p.tags && p.tags.length > 0 ? (
          <span className="flex flex-wrap gap-1.5">
            {p.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="bg-card">
                {tag}
              </Badge>
            ))}
          </span>
        ) : (
          "—"
        ),
    },
    {
      label: "Description",
      render: (p) => <span className="text-muted-foreground">{p.description ?? "—"}</span>,
    },
  ];

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="flex items-center gap-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        <Scale className="size-9 text-primary" aria-hidden="true" />
        Compare products
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Side-by-side details for up to three products. Use the Compare button on any product card to
        add or remove it here.
      </p>

      {ids.length < 2 ? (
        <div className="mt-10">
          <EmptyState
            title={ids.length === 0 ? "Nothing to compare yet" : "Add one more product"}
            description={
              ids.length === 0
                ? "Tap Compare on any product card to select up to three products, then come back here."
                : "Comparison needs at least two products. Add one more from the catalogue."
            }
            action={
              <Button asChild>
                <Link href="/explore">Explore products</Link>
              </Button>
            }
          />
        </div>
      ) : loading ? (
        <div role="status" className="mt-10 space-y-4">
          <span className="sr-only">Loading comparison…</span>
          <Skeleton className="h-64 w-full" aria-hidden="true" />
        </div>
      ) : error ? (
        <div className="mt-10">
          <ErrorState
            title="Comparison unavailable"
            description={error}
            action={
              <Button variant="outline" onClick={() => void load()}>
                Try again
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {result && result.missingIds.length > 0 ? (
            <p
              role="alert"
              className="mt-6 rounded-md bg-secondary px-4 py-3 text-sm text-secondary-foreground"
            >
              {result.missingIds.length} selected product
              {result.missingIds.length === 1 ? " is" : "s are"} no longer available and{" "}
              {result.missingIds.length === 1 ? "was" : "were"} excluded from this comparison.
            </p>
          ) : null}

          <div className="mt-8 overflow-x-auto rounded-lg border border-border bg-card shadow-card">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Product comparison</caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="w-44 px-5 py-4 font-semibold text-muted-foreground">
                    Parameter
                  </th>
                  {products.map((product) => (
                    <th key={product.id} scope="col" className="min-w-52 px-5 py-4 align-top">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => remove(product.id)}
                          aria-label={`Remove ${product.name} from comparison`}
                          className="absolute right-0 top-0 inline-flex size-7 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <X className="size-4" aria-hidden="true" />
                        </button>
                        {product.thumbnailUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.thumbnailUrl}
                            alt={product.name}
                            loading="lazy"
                            className="aspect-[4/3] w-full rounded-md object-cover"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex aspect-[4/3] w-full items-end rounded-md bg-gradient-to-br from-primary/85 to-charcoal p-3 font-display font-bold text-white"
                          >
                            {product.name}
                          </div>
                        )}
                        <p className="mt-3 font-display text-lg font-bold leading-snug">
                          {product.name}
                        </p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-b border-border last:border-0">
                    <th scope="row" className="px-5 py-4 font-medium text-muted-foreground">
                      {row.label}
                    </th>
                    {products.map((product) => (
                      <td key={product.id} className="px-5 py-4 align-top">
                        <span
                          className={cn(
                            row.highlight?.(product) &&
                              "inline-flex items-center gap-1.5 rounded-md bg-accent px-2 py-1 font-semibold text-accent-foreground",
                          )}
                        >
                          {row.highlight?.(product) ? (
                            <Trophy className="size-3.5" aria-hidden="true" />
                          ) : null}
                          {row.render(product)}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="px-5 py-4 font-medium text-muted-foreground">
                    Actions
                  </th>
                  {products.map((product) => (
                    <td key={product.id} className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="charcoal" asChild>
                          <Link href={`/products/${product.slug}`}>View details</Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          loading={addingId === product.id}
                          disabled={addingId === product.id}
                          onClick={() => void handleAddToCart(product)}
                        >
                          Add to cart
                        </Button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="outline" asChild>
              <Link href="/explore">Keep browsing</Link>
            </Button>
            <Button variant="ghost" onClick={clear}>
              Clear comparison ({entries.length})
            </Button>
          </div>
        </>
      )}
    </Container>
  );
}
