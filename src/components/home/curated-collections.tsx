import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import type { ProductCardData } from "@/components/product/product-card";
import { formatNumber } from "@/lib/format";
import { fetchApiData, type PaginatedResult } from "@/lib/server-api";

interface CollectionDef {
  title: string;
  description: string;
  href: string;
  queryPath: string;
}

const COLLECTIONS: CollectionDef[] = [
  {
    title: "Trending now",
    description: "The best-selling approved products across the marketplace.",
    href: "/explore?sort=totalSales",
    queryPath: "/products?limit=3&sort=totalSales",
  },
  {
    title: "Featured picks",
    description: "Hand-picked by the PixelMart team from the approved catalogue.",
    href: "/explore?featured=true",
    queryPath: "/products?limit=3&featured=true",
  },
  {
    title: "Top rated",
    description: "Highest-rated products, ranked by buyer reviews.",
    href: "/explore?sort=rating",
    queryPath: "/products?limit=3&sort=rating",
  },
  {
    title: "Newest drops",
    description: "The latest approved products to join the marketplace.",
    href: "/explore?sort=newest",
    queryPath: "/products?limit=3&sort=newest",
  },
];

/**
 * Curated collections: titled, query-backed groupings of real approved
 * products, each card showing a collage of its top items. Sections with no
 * matching products are omitted.
 */
export async function CuratedCollections() {
  const collections = await Promise.all(
    COLLECTIONS.map(async (def) => {
      const data = await fetchApiData<PaginatedResult<ProductCardData>>(def.queryPath);
      return { def, items: data?.items ?? [], total: data?.total ?? 0 };
    }),
  );
  const visible = collections.filter((c) => c.items.length > 0);
  if (visible.length === 0) return null;

  return (
    <section aria-label="Curated collections" className="border-t border-border">
      <Container className="py-16 sm:py-20">
        <SectionHeading
          title="Curated collections"
          description="Starting points sorted by real marketplace data — sales, ratings, and recency."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {visible.map(({ def, items, total }, index) => (
            <Reveal key={def.title} delay={index * 0.06}>
              <Link
                href={def.href}
                className="group block overflow-hidden rounded-lg border border-border bg-card shadow-card transition-[box-shadow,transform] duration-300 hover:shadow-[8px_8px_0_0_rgba(18,23,43,0.16)] motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Explore the ${def.title} collection`}
              >
                <span className="grid grid-cols-3 gap-1 bg-secondary">
                  {items.slice(0, 3).map((product, i) => (
                    <span
                      key={product.id}
                      className={
                        i === 0
                          ? "relative col-span-2 row-span-2 block aspect-[4/3] overflow-hidden"
                          : "relative block aspect-[4/3] overflow-hidden"
                      }
                    >
                      {product.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.thumbnailUrl}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center bg-gradient-to-br from-primary/85 via-primary to-charcoal p-2 text-center text-xs font-bold text-white">
                          {product.name}
                        </span>
                      )}
                    </span>
                  ))}
                </span>
                <span className="block p-5">
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-display text-lg font-bold tracking-tight">
                      {def.title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      Explore
                      <ArrowRight
                        className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                    {def.description}
                  </span>
                  <span className="mt-2 block text-xs font-medium text-muted-foreground">
                    {formatNumber(total)} product{total === 1 ? "" : "s"}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
