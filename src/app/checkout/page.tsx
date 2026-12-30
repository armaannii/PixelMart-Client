"use client";

import { ArrowLeft, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { FormError } from "@/components/auth/auth-shell";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/lib/auth-client";
import {
  createCheckoutOrder,
  fetchCart,
  fetchPaymentMethods,
  initiateOrderPayment,
  type CartData,
  type OrderSummary,
  type PaymentProvider,
} from "@/lib/cart-api";

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BDT" }).format(value);
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [placing, setPlacing] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();
  const [pendingOrder, setPendingOrder] = useState<OrderSummary | null>(null);
  const [provider, setProvider] = useState<PaymentProvider>("sslcommerz");
  const [availableProviders, setAvailableProviders] = useState<Record<PaymentProvider, boolean>>({
    sslcommerz: true,
    stripe: false,
  });

  const loadCart = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCart(await fetchCart());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Your cart could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace("/login?returnTo=%2Fcheckout");
      return;
    }
    if (session?.user) {
      void loadCart();
    }
  }, [loadCart, router, session?.user, sessionPending]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const methods = await fetchPaymentMethods();
      if (cancelled || methods.length === 0) return;
      const availability = Object.fromEntries(
        methods.map((method) => [method.provider, method.available]),
      ) as Partial<Record<PaymentProvider, boolean>>;
      setAvailableProviders({
        sslcommerz: availability.sslcommerz ?? false,
        stripe: availability.stripe ?? false,
      });
      if (!availability.sslcommerz && availability.stripe) {
        setProvider("stripe");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handlePlaceOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPlacing(true);
    setFormError(undefined);

    try {
      const order = pendingOrder ?? (await createCheckoutOrder(note));
      setPendingOrder(order);
      const payment = await initiateOrderPayment(order.id, provider);

      if (payment.redirectUrl) {
        window.location.assign(payment.redirectUrl);
        return;
      }
      router.push(`/checkout/result?status=paid&order=${order.orderNumber}&id=${order.id}`);
    } catch (placeError) {
      const message =
        placeError instanceof Error ? placeError.message : "Could not start checkout.";
      setFormError(
        pendingOrder
          ? `${message} Your order ${pendingOrder.orderNumber} is saved — you can retry payment.`
          : message,
      );
      toast.error("Checkout failed", { description: message });
      setPlacing(false);
    }
  }

  if (sessionPending || loading) {
    return (
      <Container className="py-10 sm:py-14">
        <div role="status" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <span className="sr-only">Loading checkout…</span>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-10 sm:py-14">
        <ErrorState
          title="Checkout unavailable"
          description={error}
          action={
            <Button variant="outline" onClick={() => void loadCart()}>
              Try again
            </Button>
          }
        />
      </Container>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Container className="py-10 sm:py-14">
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Checkout
        </h1>
        <div className="mt-10">
          <EmptyState
            title="Nothing to check out"
            description="Your cart is empty. Add a digital product first — payment happens after you review your order."
            action={
              <Button asChild>
                <Link href="/explore">Explore products</Link>
              </Button>
            }
          />
        </div>
      </Container>
    );
  }

  const regularSubtotal = cart.items.reduce(
    (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
    0,
  );
  const discountTotal = Math.max(0, regularSubtotal - cart.subtotal);

  return (
    <Container className="py-10 sm:py-14">
      <Link
        href="/cart"
        className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to cart
      </Link>
      <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        Checkout
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Review your order, then continue to secure payment via SSLCommerz. The amount charged is
        always confirmed by our server from current product prices.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
          <section
            aria-labelledby="checkout-items"
            className="rounded-lg border border-border bg-card p-6 shadow-card"
          >
            <h2 id="checkout-items" className="font-display text-xl font-extrabold tracking-tight">
              Your items
            </h2>
            <ul className="mt-4 divide-y divide-border">
              {cart.items.map((item) => (
                <li key={item.productId} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.product?.name ?? "Product"}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.product?.seller?.name
                        ? `by ${item.product.seller.name}`
                        : "Digital download"}
                    </p>
                  </div>
                  <p className="whitespace-nowrap font-display font-extrabold">
                    {formatPrice(
                      (item.product?.effectivePrice ??
                        item.product?.discountPrice ??
                        item.product?.price ??
                        0) * item.quantity,
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-border bg-card p-6 shadow-card">
            <div className="grid gap-2">
              <Label htmlFor="checkout-note">
                Order note <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="checkout-note"
                rows={3}
                maxLength={500}
                value={note}
                disabled={placing}
                placeholder="Anything the seller should know about this order?"
                onChange={(event) => setNote(event.target.value)}
              />
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-6 shadow-card">
            <fieldset>
              <legend className="font-display text-lg font-bold tracking-tight">
                Payment method
              </legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors ${
                    provider === "sslcommerz" ? "border-primary bg-accent/60" : "border-border"
                  } ${availableProviders.sslcommerz ? "" : "cursor-not-allowed opacity-50"}`}
                >
                  <input
                    type="radio"
                    name="payment-provider"
                    value="sslcommerz"
                    checked={provider === "sslcommerz"}
                    disabled={!availableProviders.sslcommerz || placing}
                    onChange={() => setProvider("sslcommerz")}
                    className="mt-1 accent-primary"
                  />
                  <span>
                    <span className="block font-display font-bold">SSLCommerz</span>
                    <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                      Bangladeshi cards, bKash, Nagad, Rocket and more — charged in BDT.
                    </span>
                  </span>
                </label>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors ${
                    provider === "stripe" ? "border-primary bg-accent/60" : "border-border"
                  } ${availableProviders.stripe ? "" : "cursor-not-allowed opacity-50"}`}
                >
                  <input
                    type="radio"
                    name="payment-provider"
                    value="stripe"
                    checked={provider === "stripe"}
                    disabled={!availableProviders.stripe || placing}
                    onChange={() => setProvider("stripe")}
                    className="mt-1 accent-primary"
                  />
                  <span>
                    <span className="block font-display font-bold">Stripe</span>
                    <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                      International cards via Stripe Checkout
                      {availableProviders.stripe
                        ? " (converted at the configured rate)."
                        : " — not configured."}
                    </span>
                  </span>
                </label>
              </div>
            </fieldset>
          </section>

          <FormError message={formError} />
        </form>

        <aside
          className="h-fit rounded-lg border border-border bg-card p-6 shadow-card lg:sticky lg:top-24"
          aria-labelledby="checkout-summary"
        >
          <h2 id="checkout-summary" className="font-display text-xl font-extrabold tracking-tight">
            Order summary
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-semibold">{formatPrice(regularSubtotal)}</dd>
            </div>
            {discountTotal > 0 ? (
              <div className="flex justify-between text-accent-foreground">
                <dt>Discount</dt>
                <dd className="font-semibold">−{formatPrice(discountTotal)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="font-semibold">{formatPrice(0)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3">
              <dt className="font-medium">Total to pay</dt>
              <dd className="font-display text-2xl font-extrabold">{formatPrice(cart.subtotal)}</dd>
            </div>
          </dl>
          <Button
            type="submit"
            form="checkout-form"
            className="mt-6 h-12 w-full"
            loading={placing}
            disabled={placing}
          >
            <LockKeyhole aria-hidden="true" />
            {pendingOrder ? "Retry payment" : "Pay securely"}
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            You’ll be redirected to SSLCommerz to complete payment. Your order is created as pending
            first and marked paid only after verified payment.
          </p>
        </aside>
      </div>
    </Container>
  );
}
