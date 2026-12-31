"use client";
import { formatNumber } from "@/lib/format";

import { useCallback, useEffect, useState } from "react";

import { MonthlyChart } from "@/components/seller/monthly-chart";
import { ErrorState } from "@/components/feedback/error-state";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchSellerMonthly,
  fetchSellerOverview,
  type MonthlySalesPoint,
  type SellerOverview,
} from "@/lib/seller-dashboard-api";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export default function EarningsPage() {
  const [overview, setOverview] = useState<SellerOverview | null>(null);
  const [monthly, setMonthly] = useState<MonthlySalesPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewResult, monthlyResult] = await Promise.all([
        fetchSellerOverview(),
        fetchSellerMonthly(12),
      ]);
      setOverview(overviewResult);
      setMonthly(monthlyResult);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Earnings could not be loaded.");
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
          <span className="sr-only">Loading earnings…</span>
          <div aria-hidden="true" className="grid gap-4 sm:grid-cols-3">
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
          title="Earnings unavailable"
          description={error ?? "Earnings could not be loaded."}
          action={
            <Button variant="outline" onClick={() => void load()}>
              Try again
            </Button>
          }
        />
      </Container>
    );
  }

  const cards = [
    {
      label: "Gross sales",
      value: formatMoney(overview.earnings.gross),
      hint: "Verified paid orders, all time",
    },
    {
      label: "PixelMart commission (10%)",
      value: formatMoney(overview.earnings.commission),
      hint: "Deducted automatically",
    },
    {
      label: "Net earnings",
      value: formatMoney(overview.earnings.net),
      hint: `${formatNumber(overview.salesCount)} units sold`,
    },
  ];

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Earnings</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Earnings come only from verified paid orders. PixelMart keeps a 10% commission; the
        remaining 90% is your net earnings.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-lg border border-border bg-card p-6 shadow-card">
            <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
            <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">{card.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
          </div>
        ))}
      </div>

      <Reveal className="mt-8 rounded-lg border border-border bg-card p-6 shadow-card">
        <h2 className="font-display text-xl font-extrabold tracking-tight">
          Monthly net earnings — last 12 months
        </h2>
        <div className="mt-4 text-foreground">
          <MonthlyChart data={monthly} />
        </div>
        <ul className="mt-4 grid gap-2 border-t border-border pt-4 text-sm sm:grid-cols-3">
          {monthly.map((point) => (
            <li key={point.month} className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">
                {point.label} {point.month.slice(0, 4)}
              </span>
              <span className="font-semibold">
                {formatMoney(point.net)}
                <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                  ({point.salesCount} sold)
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Reveal>

      <p className="mt-6 rounded-md bg-secondary px-4 py-3 text-sm text-secondary-foreground">
        Payouts are processed by PixelMart after verification. This page shows accrued net earnings
        from paid orders only — pending or failed payments never count.
      </p>
    </Container>
  );
}
