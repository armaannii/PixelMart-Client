"use client";
import { formatDate } from "@/lib/format";

import { Download, Heart, Package, ShoppingBag, Star, Wallet } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { DownloadButton } from "@/components/downloads/download-button";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchBuyerOverview, type BuyerOverview } from "@/lib/buyer-dashboard-api";
import { cn } from "@/lib/utils";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BDT" }).format(value);
}

const orderStatusStyles: Record<string, string> = {
  paid: "border-transparent bg-accent text-accent-foreground",
  delivered: "border-transparent bg-accent text-accent-foreground",
  pending_payment: "border-transparent bg-secondary text-secondary-foreground",
  cancelled: "border-transparent bg-destructive/10 text-destructive",
  failed: "border-transparent bg-destructive/10 text-destructive",
  refunded: "border-transparent bg-muted text-muted-foreground",
};

export default function BuyerOverviewPage() {
  const [overview, setOverview] = useState<BuyerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOverview(await fetchBuyerOverview());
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
          <span className="sr-only">Loading your overview…</span>
          <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-64 w-full" aria-hidden="true" />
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

  const stats = [
    {
      icon: ShoppingBag,
      label: "Total purchases",
      value: String(overview.totalPurchases),
      hint: "Verified paid orders",
    },
    {
      icon: Wallet,
      label: "Total amount spent",
      value: formatMoney(overview.totalSpent),
      hint: "All time",
    },
    {
      icon: Download,
      label: "Downloadable products",
      value: String(overview.downloadableProducts),
      hint: "In your library",
    },
    {
      icon: Star,
      label: "Total reviews",
      value: String(overview.totalReviews),
      hint: "Written by you",
    },
    {
      icon: Heart,
      label: "Wishlist items",
      value: String(overview.wishlistCount ?? 0),
      hint: "Saved for later — view wishlist below",
    },
  ];

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Overview</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Your purchases, spending, downloads, and reviews — all from your PixelMart account.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-5 shadow-card">
            <stat.icon className="size-5 text-primary" aria-hidden="true" />
            <p className="mt-3 font-display text-3xl font-extrabold tracking-tight">{stat.value}</p>
            <p className="mt-1 text-sm font-medium">{stat.label}</p>
            <p className="text-xs text-muted-foreground">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href="/wishlist">View wishlist</Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href="/explore">Discover products</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="recent-purchases-heading"
          className="rounded-lg border border-border bg-card p-6 shadow-card"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="recent-purchases-heading"
              className="font-display text-xl font-extrabold tracking-tight"
            >
              Recent purchases
            </h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/buyer/purchases">View all</Link>
            </Button>
          </div>
          {overview.recentPurchases.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No purchases yet"
                description="When you buy a product, it will show up here."
                action={
                  <Button size="sm" asChild>
                    <Link href="/explore">Explore products</Link>
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {overview.recentPurchases.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{order.orderNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(order.createdAt)} · {order.items.length} item
                      {order.items.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={cn(
                        "border-transparent capitalize",
                        orderStatusStyles[order.status] ?? "",
                      )}
                    >
                      {order.status.replaceAll("_", " ")}
                    </Badge>
                    <span className="font-display font-extrabold">
                      {formatMoney(order.grandTotal)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="recent-downloads-heading"
          className="rounded-lg border border-border bg-card p-6 shadow-card"
        >
          <h2
            id="recent-downloads-heading"
            className="font-display text-xl font-extrabold tracking-tight"
          >
            Recent downloads
          </h2>
          {overview.recentDownloads.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No downloads yet"
                description="Files you download from your purchases will be listed here."
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {overview.recentDownloads.map((download) => (
                <li
                  key={`${download.productId}-${download.downloadedAt}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {download.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={download.thumbnailUrl}
                        alt={download.productName ?? "Product"}
                        loading="lazy"
                        className="size-11 shrink-0 rounded-md object-cover"
                        decoding="async"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-secondary font-display font-bold text-muted-foreground"
                      >
                        {(download.productName ?? "?").slice(0, 1)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{download.productName ?? "Product"}</p>
                      <p className="text-sm text-muted-foreground">
                        {download.orderNumber} · {formatDate(download.downloadedAt)}
                      </p>
                    </div>
                  </div>
                  <DownloadButton
                    productId={download.productId}
                    productName={download.productName ?? "Product"}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Package className="size-4 shrink-0" aria-hidden="true" />
        <span>
          Looking for an older order?{" "}
          <Link
            href="/dashboard/buyer/purchases"
            className="font-semibold text-primary hover:underline"
          >
            Browse all purchases
          </Link>
          .
        </span>
      </div>
    </Container>
  );
}
