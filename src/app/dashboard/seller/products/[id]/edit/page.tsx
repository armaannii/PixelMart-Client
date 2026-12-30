"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { ProductForm } from "@/components/seller/product-form";
import { ErrorState } from "@/components/feedback/error-state";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductCardData } from "@/components/product/product-card";
import { fetchSellerProduct } from "@/lib/seller-dashboard-api";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const productId = params.id;
  const [product, setProduct] = useState<ProductCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await fetchSellerProduct(productId);
        if (!cancelled) setProduct(result);
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Product could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  return (
    <Container className="py-8 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Edit product
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Important changes to an approved product send it back for admin re-approval.
        </p>

        {loading ? (
          <div role="status" className="mt-8 space-y-4">
            <span className="sr-only">Loading product…</span>
            <Skeleton className="h-12 w-full" aria-hidden="true" />
            <Skeleton className="h-32 w-full" aria-hidden="true" />
            <Skeleton className="h-12 w-full" aria-hidden="true" />
          </div>
        ) : error || !product ? (
          <div className="mt-8">
            <ErrorState
              title="Product unavailable"
              description={error ?? "This product could not be loaded."}
              action={
                <Button variant="outline" asChild>
                  <Link href="/dashboard/seller/products">Back to my products</Link>
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-8 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
            <ProductForm initial={product} productId={product.id} />
          </div>
        )}
      </div>
    </Container>
  );
}
