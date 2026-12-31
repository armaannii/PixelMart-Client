import { BadgeCheck, Download, FileArchive, ShieldCheck, Star, Tag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { CompareToggleButton } from "@/components/compare/compare-toggle-button";
import { DownloadButton } from "@/components/downloads/download-button";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { ProductActions } from "@/components/product/product-actions";
import { ProductReviews } from "@/components/reviews/product-reviews";
import { ProductGallery, type GalleryImage } from "@/components/product/product-gallery";
import { Badge } from "@/components/ui/badge";
import { fetchApiData, type ProductDetails } from "@/lib/server-api";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function formatFileSize(bytes?: number | null): string | null {
  if (typeof bytes !== "number") return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function Stars({ rating }: { rating: number }) {
  const filled = Math.round(Math.min(5, Math.max(0, rating)));
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            "size-4",
            index < filled ? "fill-coral text-coral" : "fill-muted text-muted-foreground/50",
          )}
        />
      ))}
    </span>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const details = await fetchApiData<ProductDetails>(`/products/${encodeURIComponent(slug)}`);
  const product = details?.product;
  if (!product) {
    return { title: "Product not found", robots: { index: false, follow: false } };
  }
  const description = product.description?.slice(0, 160) ?? product.name;
  const canonical = `/products/${product.slug}`;
  return {
    title: product.name,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      url: `${siteUrl()}${canonical}`,
      images: product.thumbnailUrl ? [{ url: product.thumbnailUrl, alt: product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: product.thumbnailUrl ? [product.thumbnailUrl] : undefined,
    },
  };
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const details = await fetchApiData<ProductDetails>(`/products/${encodeURIComponent(slug)}`);

  if (!details?.product) {
    notFound();
  }

  const { product, seller, reviews } = details;
  const effectivePrice = product.discountPrice ?? product.effectivePrice ?? product.price;
  const hasDiscount =
    typeof product.discountPrice === "number" && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  const galleryImages: GalleryImage[] = [
    ...(product.thumbnailUrl ? [{ src: product.thumbnailUrl, alt: product.name }] : []),
    ...(product.previewImages ?? [])
      .filter((src) => src !== product.thumbnailUrl)
      .map((src) => ({ src, alt: `${product.name} preview` })),
  ];

  const categoryName =
    typeof product.category === "object" && product.category?.name ? product.category.name : null;
  const categorySlug =
    typeof product.category === "object" && product.category?.slug ? product.category.slug : null;
  const fileSize = formatFileSize(product.digitalFile?.fileSize);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? product.name,
    image: galleryImages.map((image) => image.src),
    sku: product.slug,
    ...(seller?.name ? { brand: { "@type": "Brand", name: seller.name } } : {}),
    offers: {
      "@type": "Offer",
      url: `${siteUrl()}/products/${product.slug}`,
      priceCurrency: "USD",
      price: effectivePrice,
      availability: "https://schema.org/InStock",
    },
    ...(typeof product.rating === "number" && (product.reviewsCount ?? 0) > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewsCount,
          },
        }
      : {}),
  };

  return (
    <Container className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link
              href="/explore"
              className="rounded-sm font-medium hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Explore
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          {categoryName ? (
            <>
              <li>
                <Link
                  href={`/explore?category=${encodeURIComponent(categorySlug ?? categoryName)}`}
                  className="rounded-sm font-medium hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {categoryName}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          ) : null}
          <li
            aria-current="page"
            className="max-w-56 truncate font-medium text-foreground sm:max-w-none"
          >
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
        <Reveal>
          <ProductGallery images={galleryImages} name={product.name} />

          <section aria-labelledby="product-description" className="mt-10">
            <h2
              id="product-description"
              className="font-display text-2xl font-extrabold tracking-tight"
            >
              About this product
            </h2>
            <p className="mt-4 whitespace-pre-line text-base leading-8 text-muted-foreground">
              {product.description}
            </p>
          </section>

          {product.tags && product.tags.length > 0 ? (
            <section aria-labelledby="product-tags" className="mt-8">
              <h2
                id="product-tags"
                className="flex items-center gap-2 font-display text-lg font-bold tracking-tight"
              >
                <Tag className="size-4 text-primary" aria-hidden="true" />
                Tags
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <li key={tag}>
                    <Link
                      href={`/explore?search=${encodeURIComponent(tag)}`}
                      className="inline-flex rounded-full border border-border bg-card px-3 py-1 text-sm font-medium shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {tag}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </Reveal>

        <Reveal delay={0.1}>
          <div className="lg:sticky lg:top-24">
            {categoryName ? (
              <p className="text-sm font-semibold text-accent-foreground">{categoryName}</p>
            ) : null}
            <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight text-balance sm:text-4xl">
              {product.name}
            </h1>

            {product.rating !== undefined ? (
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Stars rating={product.rating} />
                <span className="sr-only">Rated {product.rating} out of 5</span>
                <span aria-hidden="true">
                  {product.rating.toFixed(1)}
                  {product.reviewsCount
                    ? ` (${product.reviewsCount.toLocaleString()} reviews)`
                    : ""}
                </span>
                {typeof product.totalSales === "number" ? (
                  <span aria-hidden="true">· {product.totalSales.toLocaleString()} sales</span>
                ) : null}
              </p>
            ) : null}

            <div className="mt-6 rounded-lg border border-border bg-card p-6 shadow-card">
              <p className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-display text-4xl font-extrabold tracking-tight">
                  {formatPrice(effectivePrice)}
                </span>
                {hasDiscount ? (
                  <>
                    <span className="text-lg text-muted-foreground line-through">
                      {formatPrice(product.price)}
                    </span>
                    <Badge variant="coral">{`Save ${discountPercent}%`}</Badge>
                  </>
                ) : null}
              </p>

              <div className="mt-6">
                <ProductActions
                  productId={product.id}
                  productSlug={product.slug}
                  productName={product.name}
                />
                <DownloadButton
                  productId={product.id}
                  productName={product.name}
                  className="mt-3 h-12 w-full"
                />
                <div className="mt-3 flex gap-2">
                  <WishlistButton
                    productId={product.id}
                    productName={product.name}
                    className="h-11 flex-1"
                  />
                  <CompareToggleButton
                    productId={product.id}
                    productName={product.name}
                    className="h-11 flex-1"
                  />
                </div>
              </div>

              <dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <Download className="size-4" aria-hidden="true" />
                    Delivery
                  </dt>
                  <dd className="font-medium">Instant after payment</dd>
                </div>
                {product.digitalFile?.fileType ? (
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <FileArchive className="size-4" aria-hidden="true" />
                      File type
                    </dt>
                    <dd className="font-medium">{product.digitalFile.fileType}</dd>
                  </div>
                ) : null}
                {fileSize ? (
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">File size</dt>
                    <dd className="font-medium">{fileSize}</dd>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    Payment
                  </dt>
                  <dd className="font-medium">SSLCommerz</dd>
                </div>
              </dl>
            </div>

            {seller ? (
              <section
                aria-labelledby="seller-heading"
                className="mt-6 rounded-lg border border-border bg-card p-6 shadow-card"
              >
                <h2 id="seller-heading" className="font-display text-lg font-bold tracking-tight">
                  About the seller
                </h2>
                <div className="mt-4 flex items-center gap-3">
                  {seller.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={seller.avatarUrl}
                      alt={seller.name ?? "Seller"}
                      loading="lazy"
                      className="size-12 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="inline-flex size-12 items-center justify-center rounded-full bg-accent font-display text-base font-extrabold text-accent-foreground"
                    >
                      {seller.name ? initials(seller.name) : "?"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate font-display text-base font-bold">
                      {seller.name ?? "Seller"}
                      {seller.verified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                          <BadgeCheck className="size-4 shrink-0" aria-hidden="true" />
                          Verified
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {seller.publishedCount} published{" "}
                      {seller.publishedCount === 1 ? "product" : "products"}
                      {" · "}
                      {seller.totalSales.toLocaleString()} sales
                    </p>
                  </div>
                </div>
                {seller.bio ? (
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{seller.bio}</p>
                ) : null}
                {seller.memberSince ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Selling on PixelMart since{" "}
                    {new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
                      new Date(seller.memberSince),
                    )}
                  </p>
                ) : null}
              </section>
            ) : null}
          </div>
        </Reveal>
      </div>

      <section aria-labelledby="product-reviews" className="mt-16 border-t border-border pt-12">
        <h2
          id="product-reviews"
          className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
        >
          Reviews
        </h2>
        <ProductReviews
          productId={product.id}
          productSlug={product.slug}
          initialReviews={reviews}
        />
      </section>
    </Container>
  );
}
