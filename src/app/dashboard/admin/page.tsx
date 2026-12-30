"use client";

import { Clock, Package, ShoppingBag, Star, Store, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchAdminMonthly,
  fetchAdminOverview,
  fetchCategoryDistribution,
  type AdminMonthlyPoint,
  type AdminOverview,
  type CategoryDistributionItem,
} from "@/lib/admin-api";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BDT" }).format(value);
}

function MonthlyDualChart({ data }: { data: AdminMonthlyPoint[] }) {
  const width = 640;
  const height = 230;
  const padding = { top: 24, right: 12, bottom: 28, left: 12 };
  const chartHeight = height - padding.top - padding.bottom;
  const maxRevenue = Math.max(1, ...data.map((d) => d.revenue));
  const maxRegistrations = Math.max(1, ...data.map((d) => d.registrations));
  const groupWidth = (width - padding.left - padding.right) / Math.max(1, data.length);
  const barWidth = groupWidth * 0.32;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Monthly registrations and verified revenue chart"
        className="w-full"
      >
        {[0.25, 0.5, 0.75, 1].map((fraction) => {
          const y = padding.top + chartHeight * (1 - fraction);
          return (
            <line
              key={fraction}
              x1={padding.left}
              x2={width - padding.right}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.12"
            />
          );
        })}
        {data.map((point, index) => {
          const groupX = padding.left + index * groupWidth;
          const revenueHeight = Math.max(2, (point.revenue / maxRevenue) * chartHeight);
          const registrationHeight = Math.max(
            2,
            (point.registrations / maxRegistrations) * chartHeight,
          );
          return (
            <g key={point.month}>
              <title>{`${point.label}: ${point.registrations} registrations, ${formatMoney(point.revenue)} verified revenue (${point.salesCount} orders)`}</title>
              <rect
                x={groupX + groupWidth * 0.12}
                y={padding.top + chartHeight - revenueHeight}
                width={barWidth}
                height={revenueHeight}
                rx="4"
                className="fill-primary transition-all duration-500"
              />
              <rect
                x={groupX + groupWidth * 0.56}
                y={padding.top + chartHeight - registrationHeight}
                width={barWidth}
                height={registrationHeight}
                rx="4"
                className="fill-coral transition-all duration-500"
              />
              <text
                x={groupX + groupWidth / 2}
                y={height - 8}
                textAnchor="middle"
                className="fill-current text-[11px] font-medium opacity-70"
              >
                {point.label}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-primary" /> Verified revenue
          (left bar)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-coral" /> New registrations
          (right bar)
        </span>
      </p>
      <ul className="sr-only">
        {data.map((point) => (
          <li key={point.month}>
            {point.label}: {point.registrations} registrations, {formatMoney(point.revenue)}{" "}
            verified revenue, {point.salesCount} paid orders
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [monthly, setMonthly] = useState<AdminMonthlyPoint[]>([]);
  const [categories, setCategories] = useState<CategoryDistributionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewResult, monthlyResult, categoriesResult] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminMonthly(6),
        fetchCategoryDistribution(),
      ]);
      setOverview(overviewResult);
      setMonthly(monthlyResult);
      setCategories(categoriesResult);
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
          <span className="sr-only">Loading admin overview…</span>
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
      icon: Users,
      label: "Total users",
      value: String(overview.users.total),
      hint: `${overview.users.sellers} sellers · ${overview.users.buyers} buyers · ${overview.users.admins} admins`,
    },
    {
      icon: Package,
      label: "Products",
      value: String(overview.products.total),
      hint: `${overview.products.approved} approved · ${overview.products.pending} pending`,
    },
    {
      icon: Wallet,
      label: "Verified revenue",
      value: formatMoney(overview.verifiedRevenue),
      hint: `${overview.orders.paid} paid orders`,
    },
    {
      icon: ShoppingBag,
      label: "Pending payments",
      value: String(overview.orders.pendingPayment),
      hint: `${overview.sellerApplications.pending} seller applications awaiting review`,
    },
  ];

  const maxCategoryCount = Math.max(1, ...categories.map((c) => c.productCount));

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Overview</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Marketplace performance from live MongoDB data. Revenue counts only gateway-verified paid
        orders.
      </p>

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

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/applications"
          className="flex items-center justify-between rounded-lg border border-border bg-card px-5 py-4 shadow-sm transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex items-center gap-2 text-sm font-medium">
            <Store className="size-4 text-primary" aria-hidden="true" />
            Pending seller applications
          </span>
          <Badge
            variant="outline"
            className="border-transparent bg-secondary text-secondary-foreground"
          >
            {overview.sellerApplications.pending}
          </Badge>
        </Link>
        <Link
          href="/dashboard/admin/products"
          className="flex items-center justify-between rounded-lg border border-border bg-card px-5 py-4 shadow-sm transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex items-center gap-2 text-sm font-medium">
            <Clock className="size-4 text-primary" aria-hidden="true" />
            Products awaiting review
          </span>
          <Badge
            variant="outline"
            className="border-transparent bg-secondary text-secondary-foreground"
          >
            {overview.products.pending}
          </Badge>
        </Link>
        <Link
          href="/admin/reviews"
          className="flex items-center justify-between rounded-lg border border-border bg-card px-5 py-4 shadow-sm transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex items-center gap-2 text-sm font-medium">
            <Star className="size-4 text-primary" aria-hidden="true" />
            Hidden reviews
          </span>
          <Badge
            variant="outline"
            className="border-transparent bg-destructive/10 text-destructive"
          >
            {overview.reviews.hidden}
          </Badge>
        </Link>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Reveal className="rounded-lg border border-border bg-card p-6 shadow-card">
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            Monthly sales &amp; registrations
          </h2>
          <div className="mt-4 text-foreground">
            <MonthlyDualChart data={monthly} />
          </div>
        </Reveal>

        <Reveal delay={0.08} className="rounded-lg border border-border bg-card p-6 shadow-card">
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            Category distribution
          </h2>
          {categories.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No categories yet.</p>
          ) : (
            <ul className="mt-4 space-y-3" aria-label="Products per category">
              {categories.map((category) => (
                <li key={category.id}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-medium">{category.name}</span>
                    <span className="shrink-0 text-muted-foreground">
                      {category.productCount} product{category.productCount === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{
                        width: `${Math.round((category.productCount / maxCategoryCount) * 100)}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </Container>
  );
}
