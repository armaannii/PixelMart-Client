import { formatNumber, formatPrice } from "@/lib/format";
import { Star } from "lucide-react";
import Link from "next/link";

import { SearchBar } from "@/components/home/search-bar";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchApiData, type ProductList } from "@/lib/server-api";

export async function Hero() {
  const [products, categories] = await Promise.all([
    fetchApiData<ProductList>("/products?limit=3&sort=totalSales"),
    fetchApiData<ProductList>("/categories?limit=4"),
  ]);

  const showcase = products?.items ?? [];
  const productTotal = products?.total;
  const categoryTotal = categories?.total;

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="bg-dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_70%_60%_at_70%_20%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 bottom-0 size-80 rounded-full bg-coral/15 blur-3xl"
      />
      <Container className="relative grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <Reveal>
          <h1 className="font-display text-[2.75rem] font-extrabold leading-[0.98] tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Digital products worth your attention.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Templates, fonts, UI kits, and tools from independent creators — reviewed before they
            are listed, delivered the moment you buy.
          </p>

          <div className="mt-8">
            <SearchBar />
          </div>

          {categories && categories.items.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">Popular:</span>
              {categories.items.slice(0, 4).map((category) => (
                <Link
                  key={category.id}
                  href={`/explore?category=${encodeURIComponent(category.slug)}`}
                  className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground/80 shadow-sm transition-all hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-px"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/explore">Explore products</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="#trending">See what is trending</Link>
            </Button>
            <Button variant="ghost" size="lg" asChild>
              <Link href="#creators">Meet the creators</Link>
            </Button>
          </div>

          {typeof productTotal === "number" && typeof categoryTotal === "number" ? (
            <dl className="mt-10 flex max-w-md gap-10 border-t border-border pt-6" role="status">
              <div>
                <dt className="sr-only">Approved products</dt>
                <dd className="font-display text-3xl font-extrabold tracking-tight">
                  {formatNumber(productTotal)}
                </dd>
                <dd className="mt-1 text-sm text-muted-foreground">approved products</dd>
              </div>
              <div>
                <dt className="sr-only">Categories</dt>
                <dd className="font-display text-3xl font-extrabold tracking-tight">
                  {formatNumber(categoryTotal)}
                </dd>
                <dd className="mt-1 text-sm text-muted-foreground">categories to explore</dd>
              </div>
            </dl>
          ) : null}
        </Reveal>

        <Reveal delay={0.12} className="relative">
          {showcase.length > 0 ? (
            <div className="group relative">
              <div
                aria-hidden="true"
                className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-primary/15 via-transparent to-coral/15 blur-xl"
              />
              <div className="relative grid grid-cols-2 gap-4 sm:gap-5">
                {showcase.slice(0, 2).map((product, index) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    aria-label={`View ${product.name}`}
                    className={
                      index === 0
                        ? "-rotate-2 translate-y-1 transition-transform duration-500 group-hover:rotate-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-lg"
                        : "translate-y-5 rotate-2 transition-transform duration-500 group-hover:rotate-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-lg"
                    }
                  >
                    <div
                      className={
                        index === 0
                          ? "animate-float overflow-hidden rounded-lg border border-border bg-card shadow-lift"
                          : "animate-float-delayed overflow-hidden rounded-lg border border-border bg-card shadow-lift"
                      }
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
                            decoding="async"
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
                  </Link>
                ))}
              </div>

              {typeof showcase[0].rating === "number" ? (
                <div
                  aria-hidden="true"
                  className="animate-float-delayed absolute -top-4 right-4 hidden items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold shadow-lift sm:flex"
                >
                  <Star className="size-3.5 fill-coral text-coral" aria-hidden="true" />
                  {showcase[0].rating.toFixed(1)}
                  <span className="font-normal text-muted-foreground">
                    · {formatNumber(showcase[0].reviewsCount ?? 0)} reviews
                  </span>
                </div>
              ) : null}
              {typeof showcase[0].totalSales === "number" ? (
                <div
                  aria-hidden="true"
                  className="animate-float absolute -bottom-3 left-4 hidden items-center gap-1.5 rounded-full bg-charcoal px-3 py-1.5 text-xs font-semibold text-charcoal-foreground shadow-lift sm:flex"
                >
                  {formatNumber(showcase[0].totalSales)} sales
                </div>
              ) : null}

              {showcase[2] ? (
                <div className="relative mt-8 rotate-1 transition-transform duration-500 group-hover:rotate-0">
                  <Link
                    href={`/products/${showcase[2].slug}`}
                    className="flex items-center justify-between gap-3 rounded-lg bg-charcoal px-5 py-4 text-charcoal-foreground shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={`View trending product ${showcase[2].name}`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold">
                        {showcase[2].name}
                      </p>
                      <p className="truncate text-sm text-charcoal-foreground/70">
                        {typeof showcase[2].totalSales === "number"
                          ? `${formatNumber(showcase[2].totalSales)} sales and counting`
                          : "Loved by buyers"}
                      </p>
                    </div>
                    <Badge variant="coral">Trending</Badge>
                  </Link>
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
