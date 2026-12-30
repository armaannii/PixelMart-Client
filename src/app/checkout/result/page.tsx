"use client";

import { BadgeCheck, CircleAlert, Clock, LockKeyhole, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { fetchMyOrder, initiateOrderPayment, type OrderSummary } from "@/lib/cart-api";

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BDT" }).format(value);
}

function ResultContent() {
  const searchParams = useSearchParams();
  const { data: session, isPending: sessionPending } = useSession();
  const statusParam = searchParams.get("status") ?? "";
  const orderNumberParam = searchParams.get("order") ?? "";
  const orderId = searchParams.get("id") ?? "";
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(Boolean(orderId));
  const [paying, setPaying] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!orderId) return;
    setLoadingOrder(true);
    try {
      setOrder(await fetchMyOrder(orderId));
    } catch {
      setOrder(null);
    } finally {
      setLoadingOrder(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (session?.user && orderId) {
      void loadOrder();
    }
  }, [loadOrder, orderId, session?.user]);

  async function handleRetryPayment() {
    if (!order) return;
    setPaying(true);
    try {
      const provider = searchParams.get("provider") === "stripe" ? "stripe" : "sslcommerz";
      const payment = await initiateOrderPayment(order.id, provider);
      if (payment.redirectUrl) {
        window.location.assign(payment.redirectUrl);
        return;
      }
      toast.success("Payment confirmed", { description: order.orderNumber });
      await loadOrder();
    } catch (retryError) {
      toast.error("Could not restart payment", {
        description: retryError instanceof Error ? retryError.message : "Please try again.",
      });
    } finally {
      setPaying(false);
    }
  }

  const effectiveStatus = order?.status ?? statusParam;
  const isPaid = effectiveStatus === "paid" || effectiveStatus === "delivered";
  const isPendingPayment = effectiveStatus === "pending_payment" || effectiveStatus === "pending";
  const isCancelled = effectiveStatus === "cancelled";

  return (
    <Container className="py-12 sm:py-16">
      <div className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-6 text-center shadow-card sm:p-10">
        {isPaid ? (
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <BadgeCheck className="size-7" aria-hidden="true" />
          </span>
        ) : isPendingPayment ? (
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <Clock className="size-7" aria-hidden="true" />
          </span>
        ) : (
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            {isCancelled ? (
              <XCircle className="size-7" aria-hidden="true" />
            ) : (
              <CircleAlert className="size-7" aria-hidden="true" />
            )}
          </span>
        )}

        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {isPaid
            ? "Payment confirmed"
            : isPendingPayment
              ? "Payment pending"
              : isCancelled
                ? "Payment cancelled"
                : "Payment not completed"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground" role="status">
          {isPaid
            ? "Thank you — your order is paid and marked in your account. Downloads unlock once delivery is enabled for your purchase."
            : isPendingPayment
              ? "We are still confirming your payment with SSLCommerz. If you completed payment, keep this page open and refresh in a moment — orders are only marked paid after gateway verification."
              : isCancelled
                ? "You cancelled at the payment gateway. Your order is still saved as pending, so you can try paying again whenever you are ready."
                : "The payment did not complete. Your order is not marked paid — you can review your cart and try again."}
        </p>

        {orderNumberParam || order?.orderNumber ? (
          <p className="mt-4 text-sm font-semibold">
            Order {order?.orderNumber ?? orderNumberParam}
            {order ? ` · ${formatPrice(order.grandTotal)}` : ""}
          </p>
        ) : null}

        {loadingOrder || sessionPending ? (
          <Skeleton className="mx-auto mt-6 h-5 w-48" aria-hidden="true" />
        ) : order ? (
          <ul className="mx-auto mt-6 max-w-md space-y-2 border-t border-border pt-5 text-left text-sm">
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.title}`}
                className="flex items-center justify-between gap-3"
              >
                <span className="truncate">
                  {item.sellerName ? `${item.sellerName} — ` : ""}
                  {item.title}
                </span>
                <span className="whitespace-nowrap font-medium">{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {order?.status === "pending_payment" ? (
            <Button loading={paying} disabled={paying} onClick={() => void handleRetryPayment()}>
              <LockKeyhole className="size-4" aria-hidden="true" />
              Retry payment
            </Button>
          ) : null}
          <Button variant="outline" asChild>
            <Link href="/explore">Continue exploring</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/cart">View cart</Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-12 sm:py-16">
          <div role="status" className="mx-auto max-w-2xl space-y-4">
            <span className="sr-only">Loading payment result…</span>
            <Skeleton className="h-64 w-full" aria-hidden="true" />
          </div>
        </Container>
      }
    >
      <ResultContent />
    </Suspense>
  );
}
