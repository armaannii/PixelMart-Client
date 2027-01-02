import { Globe, Mail } from "lucide-react";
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
    heading: "Company & Sellers",
    links: [
      { label: "About PixelMart", href: "/about" },
      { label: "Become a seller", href: "/sell" },
      { label: "Contact", href: "/contact" },
      { label: "Create an account", href: "/signup" },
    ],
  },
  {
    heading: "Legal & Support",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Sign in", href: "/login" },
    ],
  },
];

function XLogoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true" focusable="false">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-charcoal-foreground">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link
              href="/"
              className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight"
            >
              <LogoMark className="size-7 shrink-0" />
              PixelMart
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-charcoal-foreground/70">
              Digital products from independent creators — templates, fonts, UI kits, and more, in
              one marketplace.
            </p>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="mailto:support@pixelmart.io"
                aria-label="Email PixelMart support"
                className="inline-flex size-9 items-center justify-center rounded-md border border-white/10 text-charcoal-foreground/75 transition-colors hover:border-primary/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <Mail className="size-4" aria-hidden="true" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on X"
                className="inline-flex size-9 items-center justify-center rounded-md border border-white/10 text-charcoal-foreground/75 transition-colors hover:border-primary/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <XLogoIcon />
              </a>
              <a
                href="https://pixelmart.io"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart website"
                className="inline-flex size-9 items-center justify-center rounded-md border border-white/10 text-charcoal-foreground/75 transition-colors hover:border-primary/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <Globe className="size-4" aria-hidden="true" />
              </a>
            </div>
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
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
            <span>support@pixelmart.io</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
