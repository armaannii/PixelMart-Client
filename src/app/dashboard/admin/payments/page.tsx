"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { fetchAdminPayments, type AdminPayment } from "@/lib/admin-api";
import type { PaginatedResult } from "@/lib/server-api";
import { cn } from "@/lib/utils";

function formatPrice(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

const txnStatusStyles: Record<string, string> = {
  success: "border-transparent bg-accent text-accent-foreground",
  pending: "border-transparent bg-secondary text-secondary-foreground",
  initiated: "border-transparent bg-secondary text-secondary-foreground",
  failed: "border-transparent bg-destructive/10 text-destructive",
  cancelled: "border-transparent bg-destructive/10 text-destructive",
  refunded: "border-transparent bg-muted text-muted-foreground",
};

export default function AdminPaymentsPage() {
  const [result, setResult] = useState<PaginatedResult<AdminPayment> | null>(null);
  const [provider, setProvider] = useState("all");
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await fetchAdminPayments({ provider, status, search, page, limit: 10 }));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Payments could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page, provider, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput);
    setPage(1);
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Payments</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Every gateway transaction attempt with its validation outcome. Payments are only confirmed
        through verified gateway callbacks/IPN — never manually.
      </p>

      <form className="mt-8 flex flex-wrap items-end gap-3" onSubmit={handleSearch}>
        <div className="grid gap-2">
          <Label htmlFor="admin-payments-provider">Provider</Label>
          <Select
            id="admin-payments-provider"
            className="w-44"
            value={provider}
            onChange={(event) => {
              setProvider(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All providers</option>
            <option value="sslcommerz">SSLCommerz</option>
            <option value="stripe">Stripe</option>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="admin-payments-status">Transaction status</Label>
          <Select
            id="admin-payments-status"
            className="w-48"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All statuses</option>
            <option value="success">Success</option>
            <option value="pending">Pending</option>
            <option value="initiated">Initiated</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </Select>
        </div>
        <div className="grid flex-1 gap-2 sm:max-w-xs">
          <Label htmlFor="admin-payments-search">Search transaction or order</Label>
          <Input
            id="admin-payments-search"
            type="search"
            value={searchInput}
            placeholder="Transaction ID or PM-…"
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {loading ? (
        <div role="status" className="mt-8">
          <span className="sr-only">Loading payments…</span>
          <TextBlockSkeleton lines={6} />
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorState
            title="Payments unavailable"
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
            title="No payments found"
            description="No transactions match this filter yet."
          />
        </div>
      ) : (
        <>
          <div className="mt-8 overflow-x-auto rounded-lg border border-border bg-card shadow-card">
            <table className="w-full min-w-[920px] text-left text-sm">
              <caption className="sr-only">Payment transactions</caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Date
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Order
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Provider
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Transaction ID
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">
                    Amount
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Validation
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((payment) => (
                  <tr
                    key={`${payment.orderId}-${payment.transaction.transactionId}`}
                    className="border-b border-border last:border-0"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                      {formatDate(payment.transaction.initiatedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-medium">{payment.orderNumber}</span>
                      <span className="block text-xs text-muted-foreground">
                        {payment.buyerName} · order {payment.orderStatus.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-4 capitalize">{payment.transaction.provider}</td>
                    <td className="max-w-44 px-5 py-4">
                      <span
                        className="block truncate font-mono text-xs"
                        title={payment.transaction.transactionId}
                      >
                        {payment.transaction.transactionId}
                      </span>
                      {payment.transaction.gatewayReference ? (
                        <span
                          className="block truncate font-mono text-xs text-muted-foreground"
                          title={payment.transaction.gatewayReference}
                        >
                          Ref {payment.transaction.gatewayReference}
                        </span>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-display font-extrabold">
                      {formatPrice(payment.transaction.amount, payment.transaction.currency)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant="outline"
                        className={cn(
                          "border-transparent capitalize",
                          txnStatusStyles[payment.transaction.status] ?? "",
                        )}
                      >
                        {payment.transaction.status.replaceAll("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      {payment.transaction.status === "success"
                        ? "Gateway-verified success"
                        : payment.transaction.failureReason
                          ? payment.transaction.failureReason
                          : payment.transaction.completedAt
                            ? `Completed ${formatDate(payment.transaction.completedAt)}`
                            : "Awaiting gateway callback"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="status">
              Page {result.page} of {result.totalPages} · {result.total} transactions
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
