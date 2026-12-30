"use client";

import { Heart } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { addToWishlist, fetchWishlist, removeFromWishlist } from "@/lib/features-api";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  productName,
  className,
  onToggled,
}: {
  productId: string;
  productName: string;
  className?: string;
  onToggled?: (active: boolean) => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [active, setActive] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session?.user) {
      setActive(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const wishlist = await fetchWishlist();
        if (!cancelled) setActive(wishlist.productIds.includes(productId));
      } catch {
        if (!cancelled) setActive(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId, session?.user]);

  async function handleToggle() {
    if (!session?.user) {
      router.push(`/login?returnTo=${encodeURIComponent(pathname)}`);
      return;
    }
    setBusy(true);
    try {
      if (active) {
        await removeFromWishlist(productId);
        setActive(false);
        onToggled?.(false);
        toast.success("Removed from wishlist", { description: productName });
      } else {
        await addToWishlist(productId);
        setActive(true);
        onToggled?.(true);
        toast.success("Added to wishlist", { description: productName });
      }
    } catch (toggleError) {
      toast.error(active ? "Could not remove from wishlist" : "Could not add to wishlist", {
        description: toggleError instanceof Error ? toggleError.message : "Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="icon"
      className={cn("shrink-0 bg-card shadow-sm", className)}
      loading={busy}
      disabled={busy || active === null}
      aria-pressed={active ?? false}
      aria-label={
        active ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`
      }
      onClick={() => void handleToggle()}
    >
      <Heart
        aria-hidden="true"
        className={active ? "fill-coral text-coral" : "text-muted-foreground"}
      />
    </Button>
  );
}
