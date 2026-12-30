"use client";

import { Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProductCard } from "@/components/product/product-card";
import { fetchAiRecommendations, type ProductRecommendation } from "@/lib/ai-recommendations-api";

const SUGGESTIONS = [
  "A dark dashboard UI kit for a SaaS product",
  "Elegant fonts for branding projects",
  "Presentation templates for startup pitches",
  "Icons for an ecommerce app",
];

export function RecommendationSearch() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [results, setResults] = useState<ProductRecommendation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();

  async function runSearch(text: string) {
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      setFieldError("Describe what you are looking for in a few words (at least 3 characters).");
      return;
    }
    setFieldError(undefined);
    setError(null);
    setLoading(true);
    setSubmittedQuery(trimmed);
    try {
      const data = await fetchAiRecommendations(trimmed);
      setResults(data.recommendations);
    } catch (searchError) {
      setResults(null);
      setError(
        searchError instanceof Error
          ? searchError.message
          : "AI recommendations are unavailable right now. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch(query);
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="ai-query">What are you looking for?</Label>
          <Textarea
            id="ai-query"
            rows={3}
            value={query}
            disabled={loading}
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? "ai-query-error" : "ai-query-hint"}
            placeholder="Describe the product you need — style, purpose, budget, file type…"
            onChange={(event) => setQuery(event.target.value)}
          />
          <p id="ai-query-hint" className="text-xs text-muted-foreground">
            Recommendations come only from approved PixelMart products — prices and details always
            come from the catalogue, never from the AI.
          </p>
          {fieldError ? (
            <p id="ai-query-error" role="alert" className="text-sm font-medium text-destructive">
              {fieldError}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" loading={loading} disabled={loading}>
            <Sparkles aria-hidden="true" />
            Find recommendations
          </Button>
          <div className="flex flex-wrap gap-2" aria-label="Example searches">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(suggestion);
                  void runSearch(suggestion);
                }}
                className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </form>

      <div aria-live="polite">
        {loading ? (
          <div role="status" className="mt-10">
            <p className="text-sm font-medium text-muted-foreground">
              Searching the catalogue and asking Gemini for “{submittedQuery}”…
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <span className="sr-only">Loading recommendations…</span>
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          </div>
        ) : error ? (
          <div className="mt-10">
            <ErrorState
              title="Recommendations unavailable"
              description={error}
              action={
                <Button variant="outline" onClick={() => void runSearch(submittedQuery || query)}>
                  Try again
                </Button>
              }
            />
          </div>
        ) : results && results.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No matches found"
              description={`Nothing in the approved catalogue fits “${submittedQuery}” yet. Try different words, or browse the full catalogue.`}
              action={
                <Button variant="outline" asChild>
                  <a href="/explore">Browse all products</a>
                </Button>
              }
            />
          </div>
        ) : results ? (
          <section aria-labelledby="ai-results-heading" className="mt-10">
            <h2
              id="ai-results-heading"
              className="font-display text-2xl font-extrabold tracking-tight"
            >
              Recommendations for “{submittedQuery}”
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          </section>
        ) : null}
      </div>
    </div>
  );
}
