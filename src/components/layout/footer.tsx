import Link from "next/link";

import { Container } from "@/components/layout/container";

const columns = [
  {
    heading: "Marketplace",
    links: ["Browse products", "Categories", "New releases", "Best sellers"],
  },
  {
    heading: "Sellers",
    links: ["Start selling", "Seller dashboard", "Payouts", "Seller handbook"],
  },
  {
    heading: "Support",
    links: ["Help center", "Contact us", "Refunds", "Terms and privacy"],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-charcoal-foreground">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="flex items-baseline gap-1.5 font-display text-xl font-extrabold tracking-tight">
              <span aria-hidden="true" className="inline-block size-2.5 rounded-[3px] bg-coral" />
              PixelMart
            </p>
            <p className="mt-3 max-w-xs text-sm leading-6 text-charcoal-foreground/70">
              Digital products from independent creators — templates, fonts, UI kits, and more, in
              one marketplace.
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h2 className="text-sm font-semibold">{column.heading}</h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link}>
                    <Link
                      href="#"
                      className="rounded-sm text-sm text-charcoal-foreground/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-charcoal-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright {year} PixelMart. All rights reserved.</p>
          <p>Built for creators and the people who buy from them.</p>
        </div>
      </Container>
    </footer>
  );
}
