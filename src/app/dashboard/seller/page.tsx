"use client";
import { formatNumber } from "@/lib/format";

import { Clock, Package, Star, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { MonthlyChart } from "@/components/seller/monthly-chart";
import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchSellerBestSelling,
  fetchSellerMonthly,
  fetchSellerOverview,
  type BestSellingProduct,
  type MonthlySalesPoint,
  type SellerOverview,
} from "@/lib/seller-dashboard-api";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export default function SellerOverviewPage() {
  const [overview, setOverview] = useState<SellerOverview | null>(null);
  const [monthly, setMonthly] = useState<MonthlySalesPoint[]>([]);
  const [bestSelling, setBestSelling] = useState<BestSellingProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewResult, monthlyResult, bestResult] = await Promise.all([
        fetchSellerOverview(),
        fetchSellerMonthly(6),
        fetchSellerBestSelling(5),
      ]);
      setOverview(overviewResult);
      setMonthly(monthlyResult);
      setBestSelling(bestResult);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Overview could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <Container className="py-8 sm:py-10">
        <div role="status" className="space-y-6">
          <span className="sr-only">Loading overview…</span>
          <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-72 w-full" aria-hidden="true" />
        </div>
      </Container>
    );
  }

  if (error || !overview) {
    return (
      <Container className="py-8 sm:py-10">
        <ErrorState
          title="Overview unavailable"
          description={error ?? "Overview could not be loaded."}
          action={
            <Button variant="outline" onClick={() => void load()}>
              Try again
            </Button>
          }
        />
      </Container>
    );
  }

  const statCards = [
    {
      icon: Wallet,
      label: "Net earnings",
      value: formatMoney(overview.earnings.net),
      hint: `Gross ${formatMoney(overview.earnings.gross)}`,
    },
    {
      icon: TrendingUp,
      label: "Units sold",
      value: formatNumber(overview.salesCount),
      hint: "Verified paid orders",
    },
    {
      icon: Package,
      label: "Approved products",
      value: String(overview.products.approved),
      hint: `${overview.products.total} total listed`,
    },
    {
      icon: Star,
      label: "Average rating",
      value: overview.averageRating ? overview.averageRating.toFixed(1) : "—",
      hint: `${formatNumber(overview.reviewsCount)} reviews`,
    },
  ];

  return (
    <Container className="py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Overview
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Catalogue health and earnings from verified paid orders (10% commission applied).
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/seller/products/new">Add product</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="rounded-lg border border-border bg-card p-5 shadow-card">
            <card.icon className="size-5 text-primary" aria-hidden="true" />
            <p className="mt-3 font-display text-3xl font-extrabold tracking-tight">{card.value}</p>
            <p className="mt-1 text-sm font-medium">{card.label}</p>
            <p className="text-xs text-muted-foreground">{card.hint}</p>
          </div>
        ))}
      </div>

      <div
        className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Product status statistics"
      >
        {[
          { label: "Approved", value: overview.products.approved },
          { label: "Pending review", value: overview.products.pending },
          { label: "Rejected", value: overview.products.rejected },
          { label: "Archived", value: overview.products.archived },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-lg border border-border bg-card px-5 py-4 shadow-sm"
          >
            <span className="text-sm font-medium text-muted-foreground">{item.label}</span>
            <span className="font-display text-xl font-extrabold">{item.value}</span>
          </div>
        ))}
      </div>

      <Reveal className="mt-8 rounded-lg border border-border bg-card p-6 shadow-card">
        <h2 className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
          <Clock className="size-5 text-primary" aria-hidden="true" />
          Monthly net earnings — last 6 months
        </h2>
        <div className="mt-4 text-foreground">
          <MonthlyChart data={monthly} />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Bars show net earnings after the 10% PixelMart commission. Zero months have no verified
          paid orders yet.
        </p>
      </Reveal>

      <section aria-labelledby="best-selling-heading" className="mt-8">
        <h2
          id="best-selling-heading"
          className="font-display text-xl font-extrabold tracking-tight"
        >
          Best-selling products
        </h2>
        {bestSelling.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No sales yet"
              description="Best sellers will appear here once buyers purchase your products."
            />
          </div>
        ) : (
          <ol className="mt-4 space-y-3">
            {bestSelling.map((product, index) => (
              <li
                key={product.productId}
                className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="font-display text-2xl font-extrabold text-primary/40"
                >
                  {index + 1}
                </span>
                {product.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.thumbnailUrl}
                    alt={product.name ?? "Product"}
                    loading="lazy"
                    className="size-12 rounded-md object-cover"
                    decoding="async"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-flex size-12 items-center justify-center rounded-md bg-secondary font-display font-bold text-muted-foreground"
                  >
                    {(product.name ?? "?").slice(0, 1)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{product.name ?? "Product"}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatNumber(product.unitsSold)} sold · {formatMoney(product.gross)} gross
                  </p>
                </div>
                <p className="font-display text-lg font-extrabold text-primary">
                  {formatMoney(product.net)} net
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </Container>
  );
}
