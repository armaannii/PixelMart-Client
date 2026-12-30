"use client";

import { ShoppingCart, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { addToCart } from "@/lib/cart-api";

export function ProductActions({
  productId,
  productSlug,
  productName,
}: {
  productId: string;
  productSlug: string;
  productName: string;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);

  const productPath = `/products/${productSlug}`;
  const loginHref = `/login?returnTo=${encodeURIComponent(productPath)}`;
  const signedIn = Boolean(session?.user);

  async function handleAddToCart(): Promise<boolean> {
    try {
      await addToCart(productId);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not add to cart.";
      if (message.includes("already in your cart")) {
        toast.info("Already in your cart", { description: productName });
        return true;
      }
      toast.error("Could not add to cart", { description: message });
      return false;
    }
  }

  async function onAddToCart() {
    setAdding(true);
    const ok = await handleAddToCart();
    setAdding(false);
    if (ok) {
      toast.success("Added to cart", { description: productName });
    }
  }

  async function onBuyNow() {
    setBuying(true);
    const ok = await handleAddToCart();
    setBuying(false);
    if (ok) {
      router.push("/cart");
    }
  }

  if (isPending) {
    return (
      <div className="grid gap-3" role="status" aria-label="Checking your session">
        <Button disabled aria-hidden="true" className="h-12" />
        <Button disabled variant="outline" aria-hidden="true" className="h-12" />
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="grid gap-3">
        <Button size="lg" className="h-12 w-full" asChild>
          <Link href={loginHref}>
            <Zap aria-hidden="true" />
            Buy now
          </Link>
        </Button>
        <Button size="lg" variant="outline" className="h-12 w-full" asChild>
          <Link href={loginHref}>
            <ShoppingCart aria-hidden="true" />
            Add to cart
          </Link>
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Sign in to complete your purchase — we will bring you right back here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <Button
        size="lg"
        className="h-12 w-full"
        loading={buying}
        disabled={adding || buying}
        onClick={onBuyNow}
      >
        <Zap aria-hidden="true" />
        Buy now
      </Button>
      <Button
        size="lg"
        variant="outline"
        className="h-12 w-full"
        loading={adding}
        disabled={adding || buying}
        onClick={onAddToCart}
      >
        <ShoppingCart aria-hidden="true" />
        Add to cart
      </Button>
    </div>
  );
}
