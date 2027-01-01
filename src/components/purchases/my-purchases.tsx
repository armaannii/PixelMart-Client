"use client";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { formatDate } from "@/lib/format";
import { formatPrice } from "@/lib/format";

import { ChevronDown, CreditCard } from "lucide-react";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useState } from "react";

import { DownloadButton } from "@/components/downloads/download-button";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  fetchMyOrder,
  fetchMyOrders,
  type MyOrdersFilters,
  type OrderDetail,
  type OrderSummary,
} from "@/lib/cart-api";
import type { PaginatedResult } from "@/lib/server-api";
import { cn } from "@/lib/utils";

const orderStatusStyles: Record<string, string> = {
  paid: "border-transparent bg-accent text-accent-foreground",
  delivered: "border-transparent bg-accent text-accent-foreground",
  pending_payment: "border-transparent bg-secondary text-secondary-foreground",
  cancelled: "border-transparent bg-destructive/10 text-destructive",
  failed: "border-transparent bg-destructive/10 text-destructive",
  refunded: "border-transparent bg-muted text-muted-foreground",
};

function paymentStatusLabel(order: OrderSummary): string {
  if (order.status === "paid" || order.status === "delivered") return "Paid";
  if (order.status === "refunded") return "Refunded";
  if (order.status === "cancelled") return "Cancelled";
  if (order.status === "failed") return "Failed";
  return "Pending";
}

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "delivered", label: "Delivered" },
  { value: "pending_payment", label: "Pending payment" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

/**
 * Purchase history for the signed-in user — shared by the buyer, seller, and
 * admin dashboards (each role's "My Purchases" shows only their own orders;
 * the API scopes by the authenticated buyer). Includes order search,
 * status/date filters, per-order transaction details, and downloads.
 */
export function MyPurchases({
  title = "My purchases",
  description = "Every order you have placed, with payment and transaction details. Paid items are downloadable any time.",
}: {
  title?: string;
  description?: string;
}) {
  const [result, setResult] = useState<PaginatedResult<OrderSummary> | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<MyOrdersFilters>({});
  const [searchInput, setSearchInput] = useState("");
  const hasFilters = Boolean(filters.status || filters.search || filters.from || filters.to);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await fetchMyOrders(page, 10, filters));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Purchases could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  function applyFilters(next: MyOrdersFilters) {
    setFilters(next);
    setPage(1);
  }

  function clearFilters() {
    setSearchInput("");
    applyFilters({});
  }

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleDetail(orderId: string) {
    if (expandedId === orderId) {
      setExpandedId(null);
      setDetail(null);
      return;
    }
    setExpandedId(orderId);
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      setDetail(await fetchMyOrder(orderId));
    } catch (detailFetchError) {
      setDetailError(
        detailFetchError instanceof Error
          ? detailFetchError.message
          : "Order details could not be loaded.",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>

      <form
        className="mt-6 grid gap-3 rounded-lg border border-border bg-card p-4 shadow-card sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={(event) => {
          event.preventDefault();
          applyFilters({ ...filters, search: searchInput.trim() || undefined });
        }}
      >
        <div className="grid gap-1.5">
          <Label htmlFor="purchases-search">Search orders</Label>
          <Input
            id="purchases-search"
            type="search"
            value={searchInput}
            placeholder="Order number or product…"
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="purchases-status">Status</Label>
          <Select
            id="purchases-status"
            value={filters.status ?? ""}
            onChange={(event) =>
              applyFilters({ ...filters, status: event.target.value || undefined })
            }
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="purchases-from">From</Label>
          <Input
            id="purchases-from"
            type="date"
            value={filters.from ?? ""}
            onChange={(event) =>
              applyFilters({ ...filters, from: event.target.value || undefined })
            }
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="purchases-to">To</Label>
          <Input
            id="purchases-to"
            type="date"
            value={filters.to ?? ""}
            onChange={(event) => applyFilters({ ...filters, to: event.target.value || undefined })}
          />
        </div>
        <div className="flex items-end gap-2">
          <Button type="submit" variant="outline" className="flex-1">
            Search
          </Button>
          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              onClick={clearFilters}
              aria-label="Clear purchase filters"
            >
              Clear
            </Button>
          ) : null}
        </div>
      </form>

      {loading ? (
        <div role="status" className="mt-8">
          <span className="sr-only">Loading purchases…</span>
          <TextBlockSkeleton lines={6} />
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorState
            title="Purchases unavailable"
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
            title={hasFilters ? "No purchases match your filters" : "No purchases yet"}
            description={
              hasFilters
                ? "Try a different search term, status, or date range."
                : "Products you buy will appear here with download access after payment."
            }
            action={
              hasFilters ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button asChild>
                  <Link href="/explore">Explore products</Link>
                </Button>
              )
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-8 overflow-x-auto rounded-lg border border-border bg-card shadow-card">
            <table className="w-full min-w-[820px] text-left text-sm">
              <caption className="sr-only">Your orders</caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Order ID
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Date
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Products
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">
                    Amount
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Payment status
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Order status
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((order) => (
                  <Fragment key={order.id}>
                    <tr className="border-b border-border last:border-0">
                      <td className="whitespace-nowrap px-5 py-4 font-medium">
                        {order.orderNumber}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <ul className="space-y-0.5">
                          {order.items.map((item) => (
                            <li
                              key={`${item.productId}-${item.title}`}
                              className="whitespace-nowrap"
                            >
                              {item.title}
                              {item.quantity > 1 ? (
                                <span className="text-muted-foreground"> × {item.quantity}</span>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right font-display font-extrabold">
                        {formatPrice(order.grandTotal, order.currency)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant="outline"
                          className={cn(
                            "border-transparent",
                            paymentStatusLabel(order) === "Paid"
                              ? "bg-accent text-accent-foreground"
                              : "bg-secondary text-secondary-foreground",
                          )}
                        >
                          {paymentStatusLabel(order)}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant="outline"
                          className={cn(
                            "border-transparent capitalize",
                            orderStatusStyles[order.status] ?? "",
                          )}
                        >
                          {order.status.replaceAll("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Button
                          variant="outline"
                          size="sm"
                          aria-expanded={expandedId === order.id}
                          onClick={() => void toggleDetail(order.id)}
                        >
                          <ChevronDown
                            className={cn(
                              "size-4 transition-transform",
                              expandedId === order.id && "rotate-180",
                            )}
                            aria-hidden="true"
                          />
                          {expandedId === order.id ? "Hide" : "View"}
                        </Button>
                      </td>
                    </tr>
                    {expandedId === order.id ? (
                      <tr
                        key={`${order.id}-detail`}
                        className="border-b border-border bg-secondary/40 last:border-0"
                      >
                        <td colSpan={7} className="px-5 py-5">
                          <OrderDetailPanel
                            order={order}
                            detail={detail}
                            loading={detailLoading}
                            error={detailError}
                          />
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <PaginationControls
            page={result.page}
            totalPages={result.totalPages}
            total={result.total}
            label="orders"
            loading={loading}
            onPageChange={setPage}
          />
        </>
      )}
    </Container>
  );
}

function OrderDetailPanel({
  order,
  detail,
  loading,
  error,
}: {
  order: OrderSummary;
  detail: OrderDetail | null;
  loading: boolean;
  error: string | null;
}) {
  if (loading) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Loading order details…
      </p>
    );
  }
  if (error || !detail) {
    return (
      <p role="alert" className="text-sm font-medium text-destructive">
        {error ?? "Order details unavailable."}
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h3 className="flex items-center gap-2 font-display text-base font-bold">
          <CreditCard className="size-4 text-primary" aria-hidden="true" />
          Transaction details
        </h3>
        {detail.paymentTransactions.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No payment attempts yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {detail.paymentTransactions.map((transaction) => (
              <li
                key={transaction.transactionId}
                className="rounded-md bg-card px-4 py-3 shadow-sm"
              >
                <p className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold capitalize">
                    {transaction.provider} ·{" "}
                    <span className="capitalize">{transaction.status.replaceAll("_", " ")}</span>
                  </span>
                  <span className="font-display font-extrabold">
                    {formatPrice(transaction.amount, transaction.currency)}
                  </span>
                </p>
                <p className="mt-1 break-all text-xs text-muted-foreground">
                  Txn {transaction.transactionId}
                  {transaction.gatewayReference ? ` · Ref ${transaction.gatewayReference}` : ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(transaction.initiatedAt)}
                  {transaction.completedAt ? ` → ${formatDate(transaction.completedAt)}` : ""}
                </p>
                {transaction.failureReason ? (
                  <p className="mt-1 text-xs text-destructive">{transaction.failureReason}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="font-display text-base font-bold">Items & downloads</h3>
        <ul className="mt-3 space-y-3">
          {detail.items.map((item) => (
            <li
              key={`${item.productId}-${item.title}`}
              className="flex items-center justify-between gap-3 rounded-md bg-card px-4 py-3 shadow-sm"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatPrice(item.unitPrice, detail.currency)} × {item.quantity}
                  {item.sellerName ? ` · by ${item.sellerName}` : ""}
                </p>
              </div>
              <DownloadButton productId={item.productId} productName={item.title} />
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-border pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>{formatPrice(detail.subtotal, detail.currency)}</dd>
          </div>
          {detail.discountTotal > 0 ? (
            <div className="flex justify-between text-accent-foreground">
              <dt>Discount</dt>
              <dd>−{formatPrice(detail.discountTotal, detail.currency)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between font-display text-base font-extrabold">
            <dt>Total</dt>
            <dd>{formatPrice(detail.grandTotal, detail.currency)}</dd>
          </div>
          <p className="pt-1 text-xs text-muted-foreground">
            Order {order.orderNumber} · Downloaded {detail.downloadEvents.length} time
            {detail.downloadEvents.length === 1 ? "" : "s"}
          </p>
        </dl>
      </div>
    </div>
  );
}
