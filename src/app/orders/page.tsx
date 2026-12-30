"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { DownloadButton } from "@/components/downloads/download-button";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { fetchMyOrders, type OrderSummary } from "@/lib/cart-api";
import type { PaginatedResult } from "@/lib/server-api";
import { cn } from "@/lib/utils";

function formatPrice(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
}

const statusStyles: Record<string, string> = {
  paid: "border-transparent bg-accent text-accent-foreground",
  delivered: "border-transparent bg-accent text-accent-foreground",
  pending_payment: "border-transparent bg-secondary text-secondary-foreground",
  cancelled: "border-transparent bg-destructive/10 text-destructive",
  failed: "border-transparent bg-destructive/10 text-destructive",
  refunded: "border-transparent bg-muted text-muted-foreground",
};

export default function MyOrdersPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [result, setResult] = useState<PaginatedResult<OrderSummary> | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await fetchMyOrders(page, 10));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Your orders could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace("/login?returnTo=%2Forders");
      return;
    }
    if (session?.user) {
      void load();
    }
  }, [load, router, session?.user, sessionPending]);

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">My orders</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Your purchases and downloads. Paid items can be downloaded any time from here.
      </p>

      {sessionPending || loading ? (
        <div role="status" className="mt-10 space-y-4">
          <span className="sr-only">Loading your orders…</span>
          <TextBlockSkeleton lines={5} />
          <TextBlockSkeleton lines={4} />
        </div>
      ) : error ? (
        <div className="mt-10">
          <ErrorState
            title="Orders unavailable"
            description={error}
            action={
              <Button variant="outline" onClick={() => void load()}>
                Try again
              </Button>
            }
          />
        </div>
      ) : !result || result.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No orders yet"
            description="When you buy a product, it will appear here with its download."
            action={
              <Button asChild>
                <Link href="/explore">Explore products</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <ul className="mt-10 space-y-5">
            {result.items.map((order) => (
              <li
                key={order.id}
                className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-extrabold tracking-tight">
                      {order.orderNumber}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
                        new Date(order.createdAt),
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "border-transparent capitalize",
                        statusStyles[order.status] ?? "",
                      )}
                    >
                      {order.status.replaceAll("_", " ")}
                    </Badge>
                    <p className="font-display text-lg font-extrabold">
                      {formatPrice(order.grandTotal, order.currency)}
                    </p>
                  </div>
                </div>

                <ul className="mt-4 divide-y divide-border border-t border-border">
                  {order.items.map((item) => (
                    <li
                      key={`${item.productId}-${item.title}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug ?? item.productId}`}
                          className="truncate font-semibold hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {item.title}
                        </Link>
                        <p className="text-sm text-muted-foreground">
                          {item.sellerName ? `by ${item.sellerName} · ` : ""}
                          {formatPrice(item.unitPrice, order.currency)}
                          {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                        </p>
                      </div>
                      <DownloadButton productId={item.productId} productName={item.title} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="status">
              Page {result.page} of {result.totalPages} · {result.total} orders
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page <= 1 || loading}
                onClick={() => setPage((v) => Math.max(1, v - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= result.totalPages || loading}
                onClick={() => setPage((v) => v + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </Container>
  );
}
