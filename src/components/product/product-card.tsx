import { StarRating } from "@/components/product/star-rating";
import { formatNumber, formatPrice, getDiscountPercent } from "@/lib/format";
import { BadgeCheck, ImageOff } from "lucide-react";
import Link from "next/link";

import { CompareToggleButton } from "@/components/compare/compare-toggle-button";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Shape returned by the public products API (Approved products only). */
export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  description?: string;
  category?: { id: string; name?: string; slug?: string } | string | null;
  seller?: {
    id: string;
    name?: string;
    email?: string;
    avatarUrl?: string | null;
    verified?: boolean;
  } | null;
  /** Regular price. */
  price: number;
  /** Discounted selling price, when present. */
  discountPrice?: number | null;
  effectivePrice?: number;
  status?: string;
  thumbnailUrl?: string | null;
  previewImages?: string[];
  tags?: string[];
  rating?: number;
  reviewsCount?: number;
  totalSales?: number;
  isFeatured?: boolean;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  /** Only present on seller/admin responses. */
  rejectionReason?: string | null;
  digitalFile?: {
    storageKey?: string;
    fileName?: string | null;
    fileType?: string | null;
    fileSize?: number | null;
  } | null;
}

function categoryName(category: ProductCardData["category"]): string | undefined {
  if (!category) return undefined;
  return typeof category === "string" ? category : category.name;
}

export function ProductCard({
  product,
  href,
  currencyCode = "USD",
  className,
  showWishlistButton = false,
  showCompareButton = false,
}: {
  product: ProductCardData;
  href?: string;
  currencyCode?: string;
  className?: string;
  showWishlistButton?: boolean;
  showCompareButton?: boolean;
}) {
  const effectivePrice = product.discountPrice ?? product.effectivePrice ?? product.price;
  const hasDiscount =
    typeof product.discountPrice === "number" && product.discountPrice < product.price;
  const discountPercent = getDiscountPercent(product.price, product.discountPrice);

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-card transition-[box-shadow,transform] duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_rgba(18,23,43,0.16)]",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {product.thumbnailUrl ? (
          // Seller-hosted images can come from any host, so the plain img tag
          // avoids locking the optimizer to a remote-pattern allow-list.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.thumbnailUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-secondary via-muted to-accent text-muted-foreground">
            <ImageOff className="size-8" aria-hidden="true" />
            <span className="text-xs font-medium">{product.name}</span>
          </div>
        )}
        {hasDiscount ? (
          <Badge variant="coral" className="absolute left-3 top-3 shadow-sm">
            −{discountPercent}%
          </Badge>
        ) : product.isFeatured ? (
          <Badge variant="charcoal" className="absolute left-3 top-3 shadow-sm">
            Featured
          </Badge>
        ) : null}
        {showWishlistButton ? (
          <WishlistButton
            productId={product.id}
            productName={product.name}
            className="absolute right-3 top-3 size-9"
          />
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {categoryName(product.category) ? (
          <p className="text-xs font-semibold text-accent-foreground">
            {categoryName(product.category)}
          </p>
        ) : null}
        <h3 className="mt-1.5 line-clamp-2 font-display text-lg font-bold leading-snug tracking-tight">
          {product.name}
        </h3>
        {product.seller?.name ? (
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            by {product.seller.name}
            {product.seller.verified ? (
              <span className="inline-flex items-center gap-0.5 font-medium text-primary">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                <span className="sr-only">Verified seller</span>
              </span>
            ) : null}
          </p>
        ) : null}

        {typeof product.rating === "number" && product.reviewsCount ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <StarRating className="size-3.5" rounded rating={product.rating} />
            <span className="sr-only">Rated {product.rating} out of 5.</span>
            <span aria-hidden="true">
              {product.rating.toFixed(1)}
              {` (${formatNumber(product.reviewsCount)})`}
            </span>
          </p>
        ) : null}

        <div className="mt-auto pt-2">
          <p className="flex items-baseline gap-2">
            <span className="font-display text-xl font-extrabold tracking-tight">
              {formatPrice(effectivePrice, currencyCode)}
            </span>
            {hasDiscount ? (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.price, currencyCode)}
              </span>
            ) : null}
          </p>
          <div className="flex items-center gap-2 mt-2">
            {showCompareButton ? (
              <CompareToggleButton productId={product.id} productName={product.name} />
            ) : null}
            <Button size="sm" variant="charcoal" asChild>
              <Link
                href={href ?? `/products/${product.slug}`}
                aria-label={`View details for ${product.name}`}
              >
                View
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
