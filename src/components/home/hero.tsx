import Link from "next/link";

import { SearchBar } from "@/components/home/search-bar";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchApiData, type ProductList } from "@/lib/server-api";

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export async function Hero() {
  const [products, categories] = await Promise.all([
    fetchApiData<ProductList>("/products?limit=3&sort=totalSales"),
    fetchApiData<ProductList>("/categories?limit=1"),
  ]);

  const showcase = products?.items ?? [];
  const productTotal = products?.total;
  const categoryTotal = categories?.total;

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 bottom-0 size-80 rounded-full bg-coral/10 blur-3xl"
      />
      <Container className="relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <Reveal>
          <h1 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Digital products worth your attention<span className="text-coral">.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Templates, fonts, UI kits, and tools from independent creators — reviewed before they
            are listed, delivered the moment you buy.
          </p>

          <div className="mt-8">
            <SearchBar />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="outline" asChild>
              <Link href="#trending">See what is trending</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="#creators">Meet the creators</Link>
            </Button>
          </div>

          {typeof productTotal === "number" && typeof categoryTotal === "number" ? (
            <p className="mt-8 text-sm font-medium text-muted-foreground" role="status">
              {productTotal} approved products · {categoryTotal} categories to explore
            </p>
          ) : null}
        </Reveal>

        <Reveal delay={0.12} className="relative">
          {showcase.length > 0 ? (
            <div className="grid gap-4" aria-hidden="true">
              <div className="grid grid-cols-2 gap-4">
                {showcase.slice(0, 2).map((product) => (
                  <div
                    key={product.id}
                    className="overflow-hidden rounded-lg border border-border bg-card shadow-card"
                  >
                    <div className="aspect-[4/3] bg-secondary">
                      {product.thumbnailUrl ? (
                        // Seller-hosted image: plain img avoids an optimizer host allow-list.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.thumbnailUrl}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-end bg-gradient-to-br from-primary/85 via-primary to-charcoal p-4">
                          <span className="font-display text-lg font-bold leading-tight text-white">
                            {product.name}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 p-3">
                      <span className="truncate text-sm font-semibold">{product.name}</span>
                      <span className="font-display text-sm font-extrabold text-primary">
                        {formatPrice(
                          product.discountPrice ?? product.effectivePrice ?? product.price,
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              {showcase[2] ? (
                <div className="flex items-center justify-between gap-3 rounded-lg bg-charcoal px-5 py-4 text-charcoal-foreground shadow-lift">
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold">{showcase[2].name}</p>
                    <p className="truncate text-sm text-charcoal-foreground/70">
                      {typeof showcase[2].totalSales === "number"
                        ? `${showcase[2].totalSales.toLocaleString()} sales and counting`
                        : "Loved by buyers"}
                    </p>
                  </div>
                  <Badge variant="coral">Trending</Badge>
                </div>
              ) : null}
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="grid aspect-[4/3] place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-primary via-primary/80 to-charcoal p-8 shadow-lift"
            >
              <p className="max-w-xs text-center font-display text-2xl font-extrabold leading-tight text-white">
                The next thing you build starts here.
              </p>
            </div>
          )}
        </Reveal>
      </Container>
    </section>
  );
}
