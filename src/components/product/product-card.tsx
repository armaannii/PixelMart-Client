import { ImageOff, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Presentational product data. Screens fetch real data; this shape only drives display. */
export interface ProductCardData {
  id: string;
  title: string;
  category: string;
  sellerName?: string;
  price: number;
  originalPrice?: number;
  /** 0–5, shown as stars. */
  rating?: number;
  reviewsCount?: number;
  imageUrl?: string;
  imageAlt?: string;
  badge?: string;
}

const currencyFormatter = (currencyCode: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currencyCode });

function Stars({ rating }: { rating: number }) {
  const filled = Math.round(Math.min(5, Math.max(0, rating)));
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            "size-3.5",
            index < filled ? "fill-coral text-coral" : "fill-muted text-muted-foreground/50",
          )}
        />
      ))}
    </span>
  );
}

export function ProductCard({
  product,
  href,
  currencyCode = "USD",
  className,
}: {
  product: ProductCardData;
  href?: string;
  currencyCode?: string;
  className?: string;
}) {
  const format = currencyFormatter(currencyCode);

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-card transition-[box-shadow,transform] duration-300 hover:shadow-lift motion-safe:hover:-translate-y-0.5",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.imageAlt ?? product.title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-8" aria-hidden="true" />
            <span className="text-xs font-medium">No preview image</span>
          </div>
        )}
        {product.badge ? (
          <Badge variant="coral" className="absolute left-3 top-3 shadow-sm">
            {product.badge}
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-accent-foreground">{product.category}</p>
        <h3 className="mt-1.5 line-clamp-2 font-display text-lg font-bold leading-snug tracking-tight">
          {product.title}
        </h3>
        {product.sellerName ? (
          <p className="mt-1 text-sm text-muted-foreground">by {product.sellerName}</p>
        ) : null}

        {typeof product.rating === "number" ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Stars rating={product.rating} />
            <span className="sr-only">Rated {product.rating} out of 5.</span>
            <span aria-hidden="true">
              {product.rating.toFixed(1)}
              {typeof product.reviewsCount === "number"
                ? ` (${product.reviewsCount.toLocaleString()})`
                : ""}
            </span>
          </p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="flex items-baseline gap-2">
            <span className="font-display text-xl font-extrabold tracking-tight">
              {format.format(product.price)}
            </span>
            {typeof product.originalPrice === "number" && product.originalPrice > product.price ? (
              <span className="text-sm text-muted-foreground line-through">
                {format.format(product.originalPrice)}
              </span>
            ) : null}
          </p>
          <Button size="sm" variant="charcoal" asChild>
            <Link href={href ?? "#"} aria-label={`View details for ${product.title}`}>
              View
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
