"use client";

import { ArrowRight, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { fetchCart, removeFromCart, type CartData } from "@/lib/cart-api";

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BDT" }).format(value);
}

export default function CartPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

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
    if (!isPending && !session?.user) {
      router.replace("/login?returnTo=%2Fcart");
      return;
    }
    if (session?.user) {
      void loadCart();
    }
  }, [isPending, loadCart, router, session?.user]);

  async function handleRemove(productId: string, productName: string) {
    setRemovingId(productId);
    try {
      setCart(await removeFromCart(productId));
      toast.success("Removed from cart", { description: productName });
    } catch (removeError) {
      toast.error("Could not remove item", {
        description: removeError instanceof Error ? removeError.message : "Please try again.",
      });
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Your cart</h1>

      {loading || isPending ? (
        <div role="status" className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <span className="sr-only">Loading your cart…</span>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      ) : error ? (
        <div className="mt-10">
          <ErrorState
            title="Cart unavailable"
            description={error}
            action={
              <Button variant="outline" onClick={() => void loadCart()}>
                Try again
              </Button>
            }
          />
        </div>
      ) : !cart || cart.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Your cart is empty"
            description="Browse the catalogue and add digital products here before checkout."
            action={
              <Button asChild>
                <Link href="/explore">Explore products</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="space-y-4">
            {cart.items.map((item) => (
              <li
                key={item.productId}
                className="flex gap-4 rounded-lg border border-border bg-card p-4 shadow-card"
              >
                <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-md bg-secondary sm:w-36">
                  {item.product?.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.product.thumbnailUrl}
                      alt={item.product.name}
                      loading="lazy"
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/80 to-charcoal p-2 text-center font-display text-sm font-bold text-white">
                      {item.product?.name ?? "Product"}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-base font-bold">
                    {item.product?.name ?? "Product"}
                  </h2>
                  {item.product?.seller?.name ? (
                    <p className="text-sm text-muted-foreground">by {item.product.seller.name}</p>
                  ) : null}
                  <p className="mt-2 font-display text-lg font-extrabold">
                    {formatPrice(
                      item.product?.effectivePrice ??
                        item.product?.discountPrice ??
                        item.product?.price ??
                        0,
                    )}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  loading={removingId === item.productId}
                  disabled={removingId === item.productId}
                  onClick={() => void handleRemove(item.productId, item.product?.name ?? "Item")}
                  aria-label={`Remove ${item.product?.name ?? "item"} from cart`}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>

          <aside
            className="h-fit rounded-lg border border-border bg-card p-6 shadow-card lg:sticky lg:top-24"
            aria-labelledby="cart-summary"
          >
            <h2 id="cart-summary" className="font-display text-xl font-extrabold tracking-tight">
              Order summary
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Items</dt>
                <dd className="font-semibold">{cart.count}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3">
                <dt className="font-medium">Subtotal</dt>
                <dd className="font-display text-xl font-extrabold">
                  {formatPrice(cart.subtotal)}
                </dd>
              </div>
            </dl>
            <Button className="mt-6 h-12 w-full" asChild>
              <Link href="/checkout">
                Checkout <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Secure payment via SSLCommerz. Prices are always confirmed server-side.
            </p>
          </aside>
        </div>
      )}
    </Container>
  );
}
