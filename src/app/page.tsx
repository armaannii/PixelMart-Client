import { CreditCard, Download, Search, ShieldCheck, Store, Zap } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { AssetShowcase } from "@/components/home/asset-showcase";
import { CategoryTiles } from "@/components/home/category-tiles";
import { CreatorsSection } from "@/components/home/creators-section";
import { CuratedCollections } from "@/components/home/curated-collections";
import { MetricMoment } from "@/components/home/metric-moment";
import { Hero } from "@/components/home/hero";
import { ProductSection } from "@/components/home/product-section";
import { ReviewsSection } from "@/components/home/reviews-section";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SITE_NAME, siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

function HeroFallback() {
  return (
    <section className="border-b border-border">
      <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.15fr_1fr]">
        <div role="status">
          <span className="sr-only">Loading PixelMart…</span>
          <div aria-hidden="true" className="space-y-4">
            <Skeleton className="h-14 w-4/5" />
            <Skeleton className="h-14 w-3/5" />
            <Skeleton className="mt-6 h-5 w-2/3" />
            <Skeleton className="mt-8 h-12 w-full max-w-xl" />
          </div>
        </div>
        <Skeleton className="hidden aspect-[4/3] w-full lg:block" aria-hidden="true" />
      </Container>
    </section>
  );
}

function ShowcaseFallback() {
  return (
    <section className="border-b border-border bg-charcoal">
      <Container className="py-16 sm:py-20">
        <div role="status">
          <span className="sr-only">Loading showcase…</span>
          <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="aspect-[4/3] bg-white/10" />
            <Skeleton className="aspect-[4/3] bg-white/10" />
            <Skeleton className="aspect-[4/3] bg-white/10" />
            <Skeleton className="aspect-[4/3] bg-white/10" />
          </div>
        </div>
      </Container>
    </section>
  );
}

const reasons = [
  {
    icon: ShieldCheck,
    title: "Reviewed before listing",
    description:
      "Every product is checked by PixelMart admins before it can be bought, so what you see is what you get.",
  },
  {
    icon: Zap,
    title: "Instant delivery",
    description: "Digital files are delivered right after payment — no waiting on shipping, ever.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    description: "Checkout runs through Stripe with verified payment status on every order.",
  },
  {
    icon: Store,
    title: "Made for creators",
    description:
      "Sellers keep control of their catalogue and pricing, with approvals that protect their work.",
  },
];

const steps = [
  {
    icon: Search,
    title: "Find it",
    description: "Browse approved templates, fonts, and tools, and preview them before you buy.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description: "Check out through Stripe. Your payment is verified before the order completes.",
  },
  {
    icon: Download,
    title: "Download instantly",
    description: "Your files are ready immediately after payment — keep them forever.",
  },
];

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: siteUrl(),
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${siteUrl()}/explore?search={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <Suspense fallback={<HeroFallback />}>
        <Hero />
      </Suspense>

      <Suspense fallback={<ShowcaseFallback />}>
        <AssetShowcase />
      </Suspense>

      <Suspense fallback={null}>
        <CategoryTiles />
      </Suspense>

      <ProductSection
        id="featured"
        title="Featured products"
        description="Hand-picked from the approved catalogue by the PixelMart team."
        queryPath="/products?limit=6&featured=true"
      />

      <ProductSection
        id="trending"
        className="scroll-mt-20 border-t border-border bg-card/60"
        title="Trending now"
        description="The best-selling digital products on PixelMart, ranked by total sales."
        queryPath="/products?limit=6&sort=totalSales"
      />

      <Suspense fallback={null}>
        <MetricMoment />
      </Suspense>

      <Suspense fallback={null}>
        <CuratedCollections />
      </Suspense>

      <CreatorsSection />

      <section className="border-t border-border">
        <Container className="py-16 sm:py-20">
          <SectionHeading
            title="Why choose PixelMart"
            description="A marketplace built around trust on both sides of every sale."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((reason, index) => (
              <Reveal key={reason.title} delay={index * 0.08}>
                <div className="h-full rounded-lg border border-border bg-card p-6 shadow-card transition-[box-shadow,transform] duration-300 hover:shadow-lift motion-safe:hover:-translate-y-0.5">
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <reason.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold tracking-tight">
                    {reason.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {reason.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <ReviewsSection />

      <ProductSection
        id="recent"
        className="scroll-mt-20 border-t border-border bg-card/60"
        title="Recently added"
        description="The newest approved products to join the marketplace."
        queryPath="/products?limit=6&sort=newest"
      />

      <section className="border-t border-border">
        <Container className="py-16 sm:py-20">
          <SectionHeading
            title="How it works"
            description="From discovery to download in three steps."
            align="center"
          />
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.1}>
                <li className="h-full rounded-lg border border-border bg-card p-6 shadow-card sm:p-7">
                  <span
                    aria-hidden="true"
                    className="font-display text-4xl font-extrabold text-primary/25"
                  >
                    {index + 1}
                  </span>
                  <h3 className="mt-4 flex items-center gap-2 font-display text-xl font-bold tracking-tight">
                    <step.icon className="size-5 text-primary" aria-hidden="true" />
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      <section id="seller-cta" className="scroll-mt-20 border-t border-border">
        <Container className="py-16 sm:py-20">
          <Reveal>
            <div className="relative overflow-hidden rounded-lg bg-charcoal px-6 py-12 text-charcoal-foreground shadow-lift sm:px-12 sm:py-16">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/30 blur-3xl"
              />
              <div className="relative max-w-2xl">
                <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                  Sell where your work gets seen
                </h2>
                <p className="mt-4 text-base leading-7 text-charcoal-foreground/75">
                  Create a buyer account, apply to become a seller, and list your digital products
                  for approval. Your catalogue, your prices, your audience.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button size="lg" asChild>
                    <Link href="/sell">Apply to become a seller</Link>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/25 bg-transparent text-charcoal-foreground hover:bg-white/10 hover:text-white"
                    asChild
                  >
                    <Link href="/dashboard/seller">Seller dashboard</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
