"use client";

import { useCallback, useEffect, useState } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchSellerSales, type SellerSale } from "@/lib/seller-dashboard-api";
import type { PaginatedResult } from "@/lib/server-api";
import { cn } from "@/lib/utils";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export default function SalesPage() {
  const [result, setResult] = useState<PaginatedResult<SellerSale> | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await fetchSellerSales(page, 10));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Sales could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Sales</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Only verified paid orders appear here. Amounts show your items in each order, before and
        after the 10% commission.
      </p>

      {loading ? (
        <div role="status" className="mt-8">
          <span className="sr-only">Loading sales…</span>
          <TextBlockSkeleton lines={6} />
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorState
            title="Sales unavailable"
            description={error}
            action={
              <Button variant="outline" onClick={() => void load()}>
                Try again
              </Button>
            }
          />
        </div>
      ) : !result || result.items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No sales yet"
            description="Verified paid orders for your products will appear here."
          />
        </div>
      ) : (
        <>
          <div className="mt-8 overflow-x-auto rounded-lg border border-border bg-card shadow-card">
            <table className="w-full min-w-[760px] text-left text-sm">
              <caption className="sr-only">Your verified paid orders</caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Date
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Order
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Buyer
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Items
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">
                    Gross
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">
                    Commission (10%)
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">
                    Net
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((sale) => (
                  <tr key={sale.id} className="border-b border-border last:border-0">
                    <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                      {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
                        new Date(sale.date),
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium">{sale.orderNumber}</td>
                    <td className="px-5 py-4">
                      <span className="font-medium">{sale.buyerName}</span>
                      <span className="block text-xs text-muted-foreground">{sale.buyerEmail}</span>
                    </td>
                    <td className="px-5 py-4">
                      <ul className="space-y-0.5">
                        {sale.items.map((item, index) => (
                          <li key={`${item.productId}-${index}`} className="whitespace-nowrap">
                            {item.title}{" "}
                            <span className="text-muted-foreground">× {item.quantity}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      {formatMoney(sale.gross)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-muted-foreground">
                      −{formatMoney(sale.commission)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-display font-extrabold text-primary">
                      {formatMoney(sale.net)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant="outline"
                        className={cn(
                          "border-transparent capitalize",
                          sale.status === "delivered"
                            ? "bg-accent text-accent-foreground"
                            : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        {sale.status.replace("_", " ")}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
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
