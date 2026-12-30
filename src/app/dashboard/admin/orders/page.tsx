"use client";

import { ChevronDown, CreditCard } from "lucide-react";
import { Fragment, useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { fetchAdminOrder, fetchAdminOrders, type AdminOrder } from "@/lib/admin-api";
import type { OrderDetail } from "@/lib/cart-api";
import type { PaginatedResult } from "@/lib/server-api";
import { cn } from "@/lib/utils";

function formatPrice(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

const statusStyles: Record<string, string> = {
  paid: "border-transparent bg-accent text-accent-foreground",
  delivered: "border-transparent bg-accent text-accent-foreground",
  pending_payment: "border-transparent bg-secondary text-secondary-foreground",
  cancelled: "border-transparent bg-destructive/10 text-destructive",
  failed: "border-transparent bg-destructive/10 text-destructive",
  refunded: "border-transparent bg-muted text-muted-foreground",
};

export default function AdminOrdersPage() {
  const [result, setResult] = useState<PaginatedResult<AdminOrder> | null>(null);
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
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
      setResult(await fetchAdminOrders({ status, search, page, limit: 10 }));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Orders could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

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
      setDetail(await fetchAdminOrder(orderId));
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
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Orders</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        All marketplace orders. Payment status is only ever set after gateway verification — there
        is no manual confirmation.
      </p>

      <form
        className="mt-8 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="admin-orders-status">Order status</Label>
          <Select
            id="admin-orders-status"
            className="w-48"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All statuses</option>
            <option value="pending_payment">Pending payment</option>
            <option value="paid">Paid</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
            <option value="failed">Failed</option>
          </Select>
        </div>
        <div className="grid flex-1 gap-2 sm:max-w-xs">
          <Label htmlFor="admin-orders-search">Search order, buyer, or email</Label>
          <Input
            id="admin-orders-search"
            type="search"
            value={searchInput}
            placeholder="PM-… or buyer email"
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {loading ? (
        <div role="status" className="mt-8">
          <span className="sr-only">Loading orders…</span>
          <TextBlockSkeleton lines={6} />
        </div>
      ) : error ? (
        <div className="mt-8">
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
        <div className="mt-8">
          <EmptyState title="No orders found" description="Nothing matches this filter yet." />
        </div>
      ) : (
        <>
          <div className="mt-8 overflow-x-auto rounded-lg border border-border bg-card shadow-card">
            <table className="w-full min-w-[860px] text-left text-sm">
              <caption className="sr-only">All orders</caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Order ID
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Date
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Buyer
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Products
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">
                    Amount
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Payment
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
                        <span className="font-medium">{order.buyerName}</span>
                        <span className="block text-xs text-muted-foreground">
                          {order.buyerEmail}
                        </span>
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
                            "border-transparent capitalize",
                            order.paymentStatus === "paid"
                              ? "bg-accent text-accent-foreground"
                              : "bg-secondary text-secondary-foreground",
                          )}
                        >
                          {order.paymentStatus.replaceAll("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant="outline"
                          className={cn(
                            "border-transparent capitalize",
                            statusStyles[order.status] ?? "",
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
                      <tr className="border-b border-border bg-secondary/40 last:border-0">
                        <td colSpan={8} className="px-5 py-5">
                          {detailLoading ? (
                            <p role="status" className="text-sm text-muted-foreground">
                              Loading order details…
                            </p>
                          ) : detailError || !detail ? (
                            <p role="alert" className="text-sm font-medium text-destructive">
                              {detailError ?? "Order details unavailable."}
                            </p>
                          ) : (
                            <div className="grid gap-6 lg:grid-cols-2">
                              <div>
                                <h3 className="flex items-center gap-2 font-display text-base font-bold">
                                  <CreditCard className="size-4 text-primary" aria-hidden="true" />
                                  Payment validation
                                </h3>
                                {detail.paymentTransactions.length === 0 ? (
                                  <p className="mt-2 text-sm text-muted-foreground">
                                    No payment attempts recorded.
                                  </p>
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
                                            <span className="capitalize">
                                              {transaction.status.replaceAll("_", " ")}
                                            </span>
                                          </span>
                                          <span className="font-display font-extrabold">
                                            {formatPrice(transaction.amount, transaction.currency)}
                                          </span>
                                        </p>
                                        <p className="mt-1 break-all text-xs text-muted-foreground">
                                          Txn {transaction.transactionId}
                                          {transaction.gatewayReference
                                            ? ` · Ref ${transaction.gatewayReference}`
                                            : ""}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          Initiated {formatDate(transaction.initiatedAt)}
                                          {transaction.completedAt
                                            ? ` → ${formatDate(transaction.completedAt)}`
                                            : ""}
                                        </p>
                                        {transaction.failureReason ? (
                                          <p className="mt-1 text-xs text-destructive">
                                            {transaction.failureReason}
                                          </p>
                                        ) : null}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                              <div>
                                <h3 className="font-display text-base font-bold">
                                  Items &amp; totals
                                </h3>
                                <ul className="mt-3 space-y-2 text-sm">
                                  {detail.items.map((item) => (
                                    <li
                                      key={`${item.productId}-${item.title}`}
                                      className="flex items-center justify-between gap-3 rounded-md bg-card px-4 py-3 shadow-sm"
                                    >
                                      <span className="min-w-0 truncate">
                                        <span className="font-medium">{item.title}</span>
                                        <span className="block text-xs text-muted-foreground">
                                          {item.sellerName ? `by ${item.sellerName} · ` : ""}
                                          {formatPrice(item.unitPrice, detail.currency)} ×{" "}
                                          {item.quantity}
                                        </span>
                                      </span>
                                      <span className="font-display font-extrabold">
                                        {formatPrice(item.lineTotal, detail.currency)}
                                      </span>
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
                                    Downloads recorded: {detail.downloadEvents.length}
                                  </p>
                                </dl>
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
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
