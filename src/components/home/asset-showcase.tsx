import Link from "next/link";

import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { fetchApiData, type ProductList } from "@/lib/server-api";
import { cn } from "@/lib/utils";

export async function AssetShowcase() {
  const data = await fetchApiData<ProductList>("/products?limit=6&sort=totalSales");

  return (
    <section
      aria-labelledby="showcase-heading"
      className="border-b border-border bg-charcoal text-charcoal-foreground"
    >
      <Container className="py-16 sm:py-20">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="showcase-heading"
                className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl"
              >
                Made by creators, ready to ship
              </h2>
              <p className="mt-3 max-w-xl text-base leading-7 text-charcoal-foreground/70">
                A look at the work buyers are actually downloading right now.
              </p>
            </div>
            <Button
              variant="outline"
              className="border-white/20 bg-transparent text-charcoal-foreground hover:bg-white/10 hover:text-white"
              asChild
            >
              <Link href="/explore">Explore the catalogue</Link>
            </Button>
          </div>
        </Reveal>

        <div className="mt-10">
          {data === null ? (
            <ErrorState
              title="Showcase unavailable"
              description="The live catalogue could not be loaded. Please try again."
              action={
                <Button variant="outline" asChild>
                  <Link href="/">Try again</Link>
                </Button>
              }
              className="border-white/15 bg-white/5"
            />
          ) : data.items.length === 0 ? (
            <EmptyState
              title="Nothing to showcase yet"
              description="Approved products will appear here as creators publish them."
              className="border-white/15 bg-white/5 text-charcoal-foreground"
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.items.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className={cn(
                    "group relative block overflow-hidden rounded-lg border border-white/10 shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral",
                    index === 0 && "sm:col-span-2 lg:row-span-2",
                  )}
                >
                  <div
                    className={cn(
                      "relative bg-secondary",
                      index === 0 ? "aspect-[4/3] lg:aspect-auto lg:h-full" : "aspect-[4/3]",
                    )}
                  >
                    {product.thumbnailUrl ? (
                      // Seller-hosted image: plain img avoids an optimizer host allow-list.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.thumbnailUrl}
                        alt={product.name}
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.04]"
                        decoding="async"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-end bg-gradient-to-br from-primary/90 via-primary/70 to-charcoal p-5">
                        <span className="font-display text-xl font-extrabold leading-tight text-white">
                          {product.name}
                        </span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <p className="truncate font-display text-base font-bold">{product.name}</p>
                      <p className="truncate text-xs text-white/75">
                        {typeof product.category === "object" && product.category?.name
                          ? product.category.name
                          : "Digital product"}
                        {product.seller?.name ? ` · by ${product.seller.name}` : ""}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
