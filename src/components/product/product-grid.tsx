import { PackageSearch } from "lucide-react";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ProductGridSkeleton } from "@/components/feedback/skeletons";
import { ProductCard, type ProductCardData } from "@/components/product/product-card";
import { cn } from "@/lib/utils";

const columnClasses = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;

export function ProductGrid({
  products,
  loading = false,
  columns = 4,
  emptyState,
  hrefForProduct,
  className,
  showWishlistButton = true,
  showCompareButton = true,
}: {
  products?: ProductCardData[];
  loading?: boolean;
  columns?: keyof typeof columnClasses;
  /** Shown when there are no products. Defaults to a generic empty state. */
  emptyState?: ReactNode;
  hrefForProduct?: (product: ProductCardData) => string;
  className?: string;
  showWishlistButton?: boolean;
  showCompareButton?: boolean;
}) {
  if (loading) {
    return <ProductGridSkeleton count={columns === 2 ? 2 : 4} columns={columns} />;
  }

  if (!products || products.length === 0) {
    return (
      emptyState ?? (
        <EmptyState
          icon={PackageSearch}
          title="No products found"
          description="Try a different search or category. New products are added by sellers every day."
        />
      )
    );
  }

  return (
    <ul className={cn("grid grid-cols-1 gap-5 sm:gap-6", columnClasses[columns], className)}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            href={hrefForProduct ? hrefForProduct(product) : undefined}
            showWishlistButton={showWishlistButton}
            showCompareButton={showCompareButton}
          />
        </li>
      ))}
    </ul>
  );
}
