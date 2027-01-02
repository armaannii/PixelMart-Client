"use client";

import { Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProductCard } from "@/components/product/product-card";
import { useSession } from "@/lib/auth-client";
import { smartSearchAi, type AiSmartSearchResponse } from "@/lib/ai-recommendations-api";
import { formatPrice } from "@/lib/format";

/**
 * Natural-language smart search: Gemini extracts filters (keywords, category,
 * max price, tags) and the backend runs the regular MongoDB product search.
 */
export function AiSmartSearch() {
  const { data: session, isPending } = useSession();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<AiSmartSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();

  async function runSearch() {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setFieldError("Describe what you want in a few words (at least 3 characters).");
      return;
    }
    setFieldError(undefined);
    setError(null);
    setLoading(true);
    try {
      setResult(await smartSearchAi(trimmed));
    } catch (searchError) {
      setResult(null);
      setError(
        searchError instanceof Error
          ? searchError.message
          : "Smart search is unavailable right now. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch();
  }

  if (!isPending && !session?.user) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-center shadow-card">
        <Sparkles className="mx-auto size-8 text-primary" aria-hidden="true" />
        <p className="mt-3 font-display text-lg font-bold">AI smart search</p>
        <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
          Sign in to search in plain words — “dark-mode dashboard under $50” — and let AI turn it
          into real catalogue filters.
        </p>
        <Button className="mt-4" asChild>
          <Link href="/login?returnTo=%2Frecommendations">Sign in to search</Link>
        </Button>
      </div>
    );
  }

  const filterChips = result
    ? [
        ...result.filters.keywords.map((k) => `Keyword: ${k}`),
        ...(result.filters.category ? [`Category: ${result.filters.category}`] : []),
        ...(result.filters.maxPrice != null
          ? [`Under ${formatPrice(result.filters.maxPrice)}`]
          : []),
        ...result.filters.tags.map((t) => `Tag: ${t}`),
      ]
    : [];

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="ai-smart-search-query">Describe what you need</Label>
          <div className="flex gap-2">
            <Input
              id="ai-smart-search-query"
              type="search"
              value={query}
              disabled={loading}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? "ai-smart-search-error" : undefined}
              placeholder="e.g. presentation templates for pitches under $40"
              onChange={(event) => setQuery(event.target.value)}
            />
            <Button type="submit" loading={loading} disabled={loading}>
              <Search aria-hidden="true" />
              Search
            </Button>
          </div>
          {fieldError ? (
            <p
              id="ai-smart-search-error"
              role="alert"
              className="text-sm font-medium text-destructive"
            >
              {fieldError}
            </p>
          ) : null}
        </div>
      </form>

      <div aria-live="polite">
        {loading ? (
          <div role="status" className="mt-8">
            <p className="text-sm font-medium text-muted-foreground">
              Understanding your request and searching the catalogue…
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <span className="sr-only">Loading results…</span>
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          </div>
        ) : error ? (
          <div className="mt-8">
            <ErrorState
              title="Smart search unavailable"
              description={error}
              action={
                <Button variant="outline" onClick={() => void runSearch()}>
                  Try again
                </Button>
              }
            />
          </div>
        ) : result && result.products.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No products match those filters"
              description="Try loosening the keywords or budget, or browse the full catalogue."
              action={
                <Button variant="outline" asChild>
                  <Link href="/explore">Browse all products</Link>
                </Button>
              }
            />
          </div>
        ) : result ? (
          <section aria-labelledby="ai-smart-results-heading" className="mt-8">
            <h3
              id="ai-smart-results-heading"
              className="font-display text-xl font-extrabold tracking-tight"
            >
              {result.total} result{result.total === 1 ? "" : "s"} for “{result.query}”
            </h3>
            {filterChips.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Extracted filters">
                {filterChips.map((chip) => (
                  <li
                    key={chip}
                    className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.products.map((product) => (
                <ProductCard key={product.id} product={product} className="h-full" />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
