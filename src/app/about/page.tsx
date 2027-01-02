import { CreditCard, Download, ShieldCheck, Store } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About · PixelMart",
  description:
    "Learn how PixelMart connects independent digital creators with buyers through curated quality and instant delivery.",
};

const pillars = [
  {
    icon: ShieldCheck,
    title: "Curated quality",
    description:
      "Every submitted template, UI kit, font, and code package is reviewed by PixelMart administrators before going live.",
  },
  {
    icon: Download,
    title: "Instant private delivery",
    description:
      "Deliverables are stored privately and served via short-lived signed download links immediately after verified payment.",
  },
  {
    icon: CreditCard,
    title: "Transparent Stripe checkout",
    description:
      "All orders are priced in USD and finalized server-side from verified Stripe webhook events.",
  },
  {
    icon: Store,
    title: "Creator-first economics",
    description:
      "Approved sellers keep 90% of every sale with real-time sales, earnings, and product analytics.",
  },
];

export default function AboutPage() {
  return (
    <Container className="py-12 sm:py-16">
      <Reveal className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">About PixelMart</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
          A curated marketplace for digital creators and builders.
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          PixelMart brings independent designers, developers, and educators together with teams and
          creators who need production-ready templates, UI kits, fonts, and downloadable assets.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {pillars.map((pillar) => (
          <Reveal
            key={pillar.title}
            className="rounded-lg border border-border bg-card p-6 shadow-card"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-md bg-primary/15 text-primary">
              <pillar.icon className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold">{pillar.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{pillar.description}</p>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-12 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/explore">Explore products</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/sell">Become a seller</Link>
        </Button>
      </Reveal>
    </Container>
  );
}
