import { ArrowRight, ImageOff } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import type { ProductCardData } from "@/components/product/product-card";
import { formatNumber } from "@/lib/format";
import { fetchApiData, type PaginatedResult } from "@/lib/server-api";

interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
}

/**
 * Category tiles with real catalogue previews: each tile shows the newest
 * approved product's thumbnail in that category (or the category image),
 * plus its live product count. Omitted entirely if the API is unreachable.
 */
export async function CategoryTiles() {
  const categories = await fetchApiData<PaginatedResult<CategorySummary>>("/categories?limit=6");
  if (!categories || categories.items.length === 0) return null;

  const tiles = await Promise.all(
    categories.items.map(async (category) => {
      const products = await fetchApiData<PaginatedResult<ProductCardData>>(
        `/products?category=${encodeURIComponent(category.slug)}&limit=1&sort=newest`,
      );
      return {
        category,
        thumbnailUrl: products?.items[0]?.thumbnailUrl ?? category.imageUrl,
        productCount: products?.total ?? 0,
      };
    }),
  );

  return (
    <section className="border-t border-border">
      <Container className="py-16 sm:py-20">
        <SectionHeading
          title="Browse by category"
          description="Start from a category and narrow down to the exact asset you need."
          action={
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              View all products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map(({ category, thumbnailUrl, productCount }, index) => (
            <Reveal key={category.id} delay={index * 0.06}>
              <Link
                href={`/explore?category=${encodeURIComponent(category.slug)}`}
                className="group block overflow-hidden rounded-lg border border-border bg-card shadow-card transition-[box-shadow,transform] duration-300 hover:shadow-[8px_8px_0_0_rgba(18,23,43,0.16)] motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Browse ${category.name} products`}
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-secondary">
                  {thumbnailUrl ? (
                    // Seller-hosted/category imagery: plain img avoids an optimizer allow-list.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumbnailUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/85 via-primary to-charcoal text-white">
                      <ImageOff className="size-7" aria-hidden="true" />
                      <span className="font-display text-lg font-bold">{category.name}</span>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold tracking-tight">{category.name}</h3>
                  {category.description ? (
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
                      {category.description}
                    </p>
                  ) : null}
                  <p className="mt-3 flex items-center justify-between text-sm">
                    <span className="font-medium text-muted-foreground">
                      {formatNumber(productCount)} product{productCount === 1 ? "" : "s"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-primary">
                      Explore
                      <ArrowRight
                        className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
