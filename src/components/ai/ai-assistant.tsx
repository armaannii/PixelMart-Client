"use client";

import { MessageCircleQuestion, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProductCard } from "@/components/product/product-card";
import { useSession } from "@/lib/auth-client";
import { askAiAssistant, type AiAssistantResponse } from "@/lib/ai-recommendations-api";

/** Buyer shopping assistant: grounded answers with links to real products. */
export function AiAssistant() {
  const { data: session, isPending } = useSession();
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<AiAssistantResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();

  async function runAsk() {
    const trimmed = question.trim();
    if (trimmed.length < 3) {
      setFieldError("Ask a product question in a few words (at least 3 characters).");
      return;
    }
    setFieldError(undefined);
    setError(null);
    setLoading(true);
    try {
      setResult(await askAiAssistant(trimmed));
    } catch (askError) {
      setResult(null);
      setError(
        askError instanceof Error
          ? askError.message
          : "The AI assistant is unavailable right now. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runAsk();
  }

  if (!isPending && !session?.user) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-center shadow-card">
        <MessageCircleQuestion className="mx-auto size-8 text-primary" aria-hidden="true" />
        <p className="mt-3 font-display text-lg font-bold">Ask the AI assistant</p>
        <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
          Sign in to ask product questions and get grounded answers with links to real PixelMart
          products.
        </p>
        <Button className="mt-4" asChild>
          <Link href="/login?returnTo=%2Frecommendations">Sign in to ask</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="ai-assistant-question">Ask about products</Label>
          <Textarea
            id="ai-assistant-question"
            rows={2}
            value={question}
            disabled={loading}
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? "ai-assistant-error" : undefined}
            placeholder="e.g. Which dashboard kit works well for a dark-mode SaaS admin?"
            onChange={(event) => setQuestion(event.target.value)}
          />
          {fieldError ? (
            <p
              id="ai-assistant-error"
              role="alert"
              className="text-sm font-medium text-destructive"
            >
              {fieldError}
            </p>
          ) : null}
        </div>
        <Button type="submit" loading={loading} disabled={loading}>
          <Sparkles aria-hidden="true" />
          Ask assistant
        </Button>
      </form>

      <div aria-live="polite">
        {loading ? (
          <div role="status" className="mt-8">
            <p className="text-sm font-medium text-muted-foreground">
              Checking the catalogue and drafting your answer…
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <span className="sr-only">Loading answer…</span>
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          </div>
        ) : error ? (
          <div className="mt-8">
            <ErrorState
              title="Assistant unavailable"
              description={error}
              action={
                <Button variant="outline" onClick={() => void runAsk()}>
                  Try again
                </Button>
              }
            />
          </div>
        ) : result ? (
          <div className="mt-8">
            <div className="rounded-lg border border-border bg-card p-5 shadow-card">
              <p className="flex items-start gap-2 text-sm leading-6">
                <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{result.answer}</span>
              </p>
            </div>
            {result.products.length > 0 ? (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {result.products.map((product) => (
                  <ProductCard key={product.id} product={product} className="h-full" />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
