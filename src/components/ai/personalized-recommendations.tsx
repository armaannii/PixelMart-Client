"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { useSession } from "@/lib/auth-client";
import {
  fetchPersonalizedRecommendations,
  type ProductRecommendation,
} from "@/lib/ai-recommendations-api";

/**
 * "Picked for you": the backend derives preference keywords from your own
 * wishlist/purchases (server-side) and Gemini ranks public catalogue
 * metadata. Your purchase history itself never leaves the server.
 */
export function PersonalizedRecommendations() {
  const { data: session, isPending } = useSession();
  const [results, setResults] = useState<ProductRecommendation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    setLoading(true);
    fetchPersonalizedRecommendations(6)
      .then((data) => {
        if (!cancelled) setResults(data.recommendations);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Personalized picks are unavailable right now.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  if (isPending) return null;

  if (!session?.user) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-center shadow-card">
        <Sparkles className="mx-auto size-8 text-primary" aria-hidden="true" />
        <p className="mt-3 font-display text-lg font-bold">Picked for you</p>
        <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
          Sign in and save a few products to your wishlist — we&apos;ll surface catalogue picks
          matched to your interests.
        </p>
        <Button className="mt-4" asChild>
          <Link href="/login?returnTo=%2Frecommendations">Sign in</Link>
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div role="status">
        <p className="text-sm font-medium text-muted-foreground">Preparing your picks…</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <span className="sr-only">Loading personalized recommendations…</span>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Personalized picks unavailable"
        description={error}
        action={
          <Button
            variant="outline"
            onClick={() => {
              setError(null);
              setLoading(true);
              fetchPersonalizedRecommendations(6)
                .then((data) => setResults(data.recommendations))
                .catch((loadError: unknown) =>
                  setError(
                    loadError instanceof Error
                      ? loadError.message
                      : "Personalized picks are unavailable right now.",
                  ),
                )
                .finally(() => setLoading(false));
            }}
          >
            Try again
          </Button>
        }
      />
    );
  }

  if (!results || results.length === 0) {
    return (
      <p className="rounded-lg border border-border bg-card p-5 text-sm leading-6 text-muted-foreground shadow-card">
        Wishlist a few products or make a purchase and we&apos;ll start matching the catalogue to
        your tastes here.
      </p>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {results.map((recommendation) => (
        <div key={recommendation.product.id} className="flex h-full flex-col">
          <ProductCard product={recommendation.product} className="flex-1" />
          <p className="mt-3 flex items-start gap-2 rounded-md bg-accent/60 px-4 py-3 text-sm leading-6 text-accent-foreground">
            <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="sr-only">Why this matches: </span>
              {recommendation.explanation}
            </span>
          </p>
        </div>
      ))}
    </div>
  );
}
