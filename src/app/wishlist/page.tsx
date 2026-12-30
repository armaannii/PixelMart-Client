"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { fetchWishlist, type WishlistData } from "@/lib/features-api";

export default function WishlistPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [wishlist, setWishlist] = useState<WishlistData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setWishlist(await fetchWishlist());
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Your wishlist could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login?returnTo=%2Fwishlist");
      return;
    }
    if (session?.user) {
      void load();
    }
  }, [isPending, load, router, session?.user]);

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Wishlist</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Products you saved for later. Heart any product to add or remove it here.
      </p>

      {isPending || loading ? (
        <div role="status" className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <span className="sr-only">Loading your wishlist…</span>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      ) : error ? (
        <div className="mt-10">
          <ErrorState
            title="Wishlist unavailable"
            description={error}
            action={
              <Button variant="outline" onClick={() => void load()}>
                Try again
              </Button>
            }
          />
        </div>
      ) : !wishlist || wishlist.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart on any product to save it here for later."
            action={
              <Button asChild>
                <Link href="/explore">Explore products</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.items.map((product) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                showWishlistButton
                showCompareButton
                className="h-full"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                {wishlist.productIds.includes(product.id) ? "Saved to your wishlist" : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
