import Link from "next/link";

import { Container } from "@/components/layout/container";
import { LogoMark } from "@/components/layout/logo-mark";

const columns = [
  {
    heading: "Marketplace",
    links: [
      { label: "Explore products", href: "/explore" },
      { label: "Trending", href: "/#trending" },
      { label: "Featured creators", href: "/#creators" },
      { label: "Recently added", href: "/#recent" },
    ],
  },
  {
    heading: "Sellers",
    links: [
      { label: "Become a seller", href: "/sell" },
      { label: "Seller dashboard", href: "/dashboard/seller" },
      { label: "Create an account", href: "/signup" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Help center", href: "/" },
      { label: "How it works", href: "/#seller-cta" },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-charcoal-foreground">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link href={"/"} className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
              <LogoMark className="size-7 shrink-0" />
              PixelMart
            </Link>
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
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="rounded-sm text-sm text-charcoal-foreground/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                    >
                      {link.label}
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
