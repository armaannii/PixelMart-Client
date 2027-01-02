import { Mail, MapPin, MessageSquare } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Contact · PixelMart",
  description: "Get in touch with PixelMart support for orders, seller applications, or inquiries.",
};

const channels = [
  {
    icon: Mail,
    title: "Marketplace Support",
    detail: "support@pixelmart.io",
    description: "Questions about orders, downloads, or account access. Typical reply within 1 business day.",
  },
  {
    icon: MessageSquare,
    title: "Creator & Seller Desk",
    detail: "creators@pixelmart.io",
    description: "Help with seller applications, verification badges, and product submissions.",
  },
  {
    icon: MapPin,
    title: "Operations",
    detail: "Remote-first · Worldwide",
    description: "Serving independent digital creators and buyers globally.",
  },
];

export default function ContactPage() {
  return (
    <Container className="py-12 sm:py-16">
      <Reveal className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Contact</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
          We&apos;re here to help.
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Reach out to our team for order support, seller onboarding questions, or marketplace
          feedback.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {channels.map((channel) => (
          <Reveal
            key={channel.title}
            className="rounded-lg border border-border bg-card p-6 shadow-card"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-md bg-primary/15 text-primary">
              <channel.icon className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold">{channel.title}</h2>
            <p className="mt-1 font-medium text-primary">{channel.detail}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{channel.description}</p>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-12 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/explore">Browse marketplace</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/orders">View my orders</Link>
        </Button>
      </Reveal>
    </Container>
  );
}
