import Link from "next/link";

import { ErrorState } from "@/components/feedback/error-state";
import { ProductGridSkeleton } from "@/components/feedback/skeletons";
import { ToastDemoButton } from "@/components/feedback/toast-demo-button";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { ProductGrid } from "@/components/product/product-grid";
import type { ProductCardData } from "@/components/product/product-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

/**
 * Design-system showcase. Sample products below exist only to preview the
 * ProductCard/ProductGrid design — they are not marketplace data.
 */
const sampleProducts: ProductCardData[] = [
  {
    id: "sample-1",
    title: "Studio UI kit for SaaS dashboards",
    category: "UI kits",
    sellerName: "Northwind Studio",
    price: 49,
    originalPrice: 79,
    rating: 4.8,
    reviewsCount: 214,
    badge: "Bestseller",
  },
  {
    id: "sample-2",
    title: "Editorial serif and sans font pairing",
    category: "Fonts",
    sellerName: "Fieldwork Type Co.",
    price: 32,
    rating: 4.9,
    reviewsCount: 96,
  },
  {
    id: "sample-3",
    title: "Portfolio website template with case-study layouts",
    category: "Templates",
    sellerName: "Atelier Mono",
    price: 59,
    originalPrice: 75,
    rating: 4.7,
    reviewsCount: 158,
    badge: "New",
  },
  {
    id: "sample-4",
    title: "Hand-drawn icon set, 1,200 glyphs",
    category: "Icons",
    sellerName: "Paper Plane Supply",
    price: 24,
    rating: 4.6,
    reviewsCount: 342,
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero — one orchestrated entrance, then quiet */}
      <section className="border-b border-border">
        <Container className="py-16 sm:py-24">
          <Reveal>
            <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-6xl">
              Digital products, from the people who make them.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
              PixelMart is a marketplace for templates, fonts, UI kits, and the other tools
              independent creators sell. This page previews the design system those products will be
              presented with.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="#products">Browse the preview</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#components">View components</Link>
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Product card + grid */}
      <section id="products" className="scroll-mt-20">
        <Container className="py-16 sm:py-20">
          <SectionHeading
            title="Product cards"
            description="Cards carry the essentials — preview, title, seller, rating, and price — and stay quiet everywhere else."
            action={
              <Button variant="outline" asChild>
                <Link href="#products">View all</Link>
              </Button>
            }
          />
          <div className="mt-10">
            <ProductGrid products={sampleProducts} hrefForProduct={() => "#products"} />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Sample products shown for design preview only.
          </p>
        </Container>
      </section>

      {/* Form controls */}
      <section id="components" className="scroll-mt-20 border-t border-border bg-card/60">
        <Container className="py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <SectionHeading
              title="Forms that stay readable"
              description="One label per field, generous touch targets, and a clear focus ring. This preview form does not send data anywhere."
            />
            <Reveal>
              <form
                className="grid gap-5 rounded-lg border border-border bg-card p-6 shadow-card sm:p-7"
                action="#components"
              >
                <div className="grid gap-2">
                  <Label htmlFor="demo-email">Email address</Label>
                  <Input
                    id="demo-email"
                    type="email"
                    placeholder="you@studio.com"
                    autoComplete="email"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="demo-topic">I am interested in</Label>
                  <Select id="demo-topic" defaultValue="ui-kits">
                    <option value="ui-kits">UI kits</option>
                    <option value="fonts">Fonts</option>
                    <option value="templates">Website templates</option>
                    <option value="icons">Icons</option>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="demo-message">What are you looking for?</Label>
                  <Textarea
                    id="demo-message"
                    placeholder="Tell us about the kind of product you want to find or sell."
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button type="submit">Join the waitlist</Button>
                  {/* Demo form: submitting reloads this preview page; no data is sent. */}
                  <ToastDemoButton />
                </div>
              </form>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* States */}
      <section className="border-t border-border">
        <Container className="py-16 sm:py-20">
          <SectionHeading
            title="Loading, empty, and error states"
            description="Each state explains itself and offers a way forward, in the same visual language."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="sr-only">Loading skeleton preview</h3>
              <ProductGridSkeleton count={2} />
            </div>
            <div className="grid content-start gap-6">
              <ErrorState
                action={
                  <Button variant="outline" size="sm">
                    Try again
                  </Button>
                }
              />
            </div>
          </div>
          <div className="mt-6">
            <ProductGrid products={[]} />
          </div>
        </Container>
      </section>
    </>
  );
}
