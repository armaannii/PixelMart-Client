"use client";
import { getInitials } from "@/lib/format";

import { ChevronDown, Search, ShoppingCart } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { LogoMark } from "@/components/layout/logo-mark";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut, useSession } from "@/lib/auth-client";
import { apiBaseUrl } from "@/lib/api-client";
import { fetchCart } from "@/lib/cart-api";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Marketplace", href: "/explore" },
  { label: "AI Discover", href: "/recommendations" },
  { label: "Trending", href: "/#trending" },
  { label: "My Orders", href: "/orders" },
  { label: "Sell on PixelMart", href: "/sell" },
];

interface NavCategory {
  id: string;
  name: string;
  slug: string;
}

interface NavFeaturedProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice: number | null;
  effectivePrice?: number;
  thumbnailUrl: string | null;
}

const DISCOVER_LINKS = [
  { label: "Newest products", href: "/explore?sort=newest" },
  { label: "Bestselling", href: "/explore?sort=totalSales" },
  { label: "Featured picks", href: "/explore?featured=true" },
  { label: "Top rated", href: "/explore?sort=rating" },
  { label: "AI recommendations", href: "/recommendations" },
];

function profileHrefForRole(role: string | undefined): string {
  if (role === "Admin") return "/dashboard/admin/profile";
  if (role === "Seller") return "/dashboard/seller/profile";
  return "/dashboard/buyer/profile";
}

function dashboardHrefForRole(role: string | undefined): string {
  if (role === "Admin") return "/dashboard/admin";
  if (role === "Seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-baseline gap-1.5 rounded-sm font-display text-xl font-extrabold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="PixelMart home"
    >
      <LogoMark className="size-7 shrink-0" />
      PixelMart
    </Link>
  );
}

/** Cart shortcut with the live item count for signed-in users. */
function CartLink({ userId }: { userId: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchCart()
      .then((cart) => {
        if (!cancelled) {
          setCount(cart.items.reduce((sum, item) => sum + item.quantity, 0));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return (
    <Link
      href="/cart"
      aria-label={count > 0 ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart"}
      className="relative inline-flex size-10 items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ShoppingCart className="size-5" aria-hidden="true" />
      {count > 0 ? (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-coral px-1 py-0.5 text-[10px] font-bold leading-none text-white"
        >
          {count > 9 ? "9+" : count}
        </span>
      ) : null}
    </Link>
  );
}

export function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [headerSearch, setHeaderSearch] = useState("");
  const [megaOpen, setMegaOpen] = useState(false);
  const [navCategories, setNavCategories] = useState<NavCategory[] | null>(null);
  const [navFeatured, setNavFeatured] = useState<NavFeaturedProduct | null>(null);

  // Lazily load mega-menu data (public endpoints) the first time it's needed.
  useEffect(() => {
    if ((!megaOpen && !open) || navCategories !== null) return;
    let cancelled = false;
    (async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch(`${apiBaseUrl()}/categories?limit=12`),
          fetch(`${apiBaseUrl()}/products?limit=1&sort=totalSales`),
        ]);
        const cats = (await catRes.json()) as { data?: { items?: NavCategory[] } };
        const prods = (await prodRes.json()) as { data?: { items?: NavFeaturedProduct[] } };
        if (!cancelled) {
          setNavCategories(cats.data?.items ?? []);
          setNavFeatured(prods.data?.items?.[0] ?? null);
        }
      } catch {
        if (!cancelled) setNavCategories([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [megaOpen, open, navCategories]);

  // Close the mega menu with Escape.
  useEffect(() => {
    if (!megaOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMegaOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [megaOpen]);

  // An expired session is treated exactly like a signed-out visitor.
  const expiresAt = session?.session?.expiresAt
    ? new Date(session.session.expiresAt).getTime()
    : null;
  const user = expiresAt !== null && expiresAt < Date.now() ? null : (session?.user ?? null);

  async function handleSignOut() {
    setSigningOut(true);
    const { error } = await signOut();
    setSigningOut(false);
    setOpen(false);

    if (error) {
      toast.error("Could not sign out", { description: "Please try again." });
      return;
    }

    toast.success("Signed out", { description: "You have been signed out." });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <nav
        className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Main"
      >
        <Logo />

        <ul className="hidden items-center gap-1 md:flex">
          <li className="relative">
            <button
              type="button"
              aria-expanded={megaOpen}
              aria-controls="marketplace-mega-menu"
              onClick={() => setMegaOpen((value) => !value)}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-3.5 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                megaOpen && "bg-accent text-foreground",
              )}
            >
              Marketplace
              <ChevronDown
                className={cn("size-4 transition-transform", megaOpen && "rotate-180")}
                aria-hidden="true"
              />
            </button>
            {megaOpen ? (
              <>
                <button
                  type="button"
                  aria-label="Close marketplace menu"
                  className="fixed inset-0 z-40 cursor-default bg-transparent"
                  onClick={() => setMegaOpen(false)}
                />
                <div
                  id="marketplace-mega-menu"
                  className="absolute left-1/2 top-full z-50 mt-2 w-[min(92vw,680px)] -translate-x-1/3 rounded-lg border border-border bg-card p-6 shadow-lift"
                >
                  <div className="grid gap-6 sm:grid-cols-3">
                    <nav aria-label="Categories">
                      <h3 className="text-sm font-semibold">Categories</h3>
                      {navCategories === null ? (
                        <p role="status" className="mt-3 text-sm text-muted-foreground">
                          Loading categories…
                        </p>
                      ) : (
                        <ul className="mt-3 space-y-1.5">
                          {navCategories.slice(0, 8).map((category) => (
                            <li key={category.id}>
                              <Link
                                href={`/explore?category=${encodeURIComponent(category.slug)}`}
                                onClick={() => setMegaOpen(false)}
                                className="block rounded-sm py-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {category.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </nav>
                    <nav aria-label="Discover">
                      <h3 className="text-sm font-semibold">Discover</h3>
                      <ul className="mt-3 space-y-1.5">
                        {DISCOVER_LINKS.map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              onClick={() => setMegaOpen(false)}
                              className="block rounded-sm py-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </nav>
                    {navFeatured ? (
                      <Link
                        href={`/products/${navFeatured.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="group block overflow-hidden rounded-md border border-border bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label={`View featured product ${navFeatured.name}`}
                      >
                        <span className="block aspect-[16/10] overflow-hidden bg-secondary">
                          {navFeatured.thumbnailUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={navFeatured.thumbnailUrl}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                            />
                          ) : (
                            <span className="flex size-full items-center justify-center bg-gradient-to-br from-primary/85 via-primary to-charcoal p-3 text-center font-display text-sm font-bold leading-tight text-white">
                              {navFeatured.name}
                            </span>
                          )}
                        </span>
                        <span className="block p-3">
                          <span className="block truncate text-sm font-semibold">
                            {navFeatured.name}
                          </span>
                          <span className="mt-0.5 block text-sm font-bold text-primary">
                            {formatPrice(
                              navFeatured.discountPrice ??
                                navFeatured.effectivePrice ??
                                navFeatured.price,
                            )}
                          </span>
                        </span>
                      </Link>
                    ) : (
                      <div className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
                        <p className="font-semibold text-foreground">Bestseller spotlight</p>
                        <p className="mt-1 leading-6">
                          Our top-selling digital products, refreshed from the live catalogue.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : null}
          </li>
          {navLinks.slice(1).map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className="rounded-md px-3.5 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex" role="status">
          <form
            role="search"
            className="relative hidden lg:block"
            onSubmit={(event) => {
              event.preventDefault();
              const trimmed = headerSearch.trim();
              router.push(trimmed ? `/explore?search=${encodeURIComponent(trimmed)}` : "/explore");
            }}
          >
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={headerSearch}
              onChange={(event) => setHeaderSearch(event.target.value)}
              placeholder="Search products…"
              aria-label="Search products"
              className="h-10 w-48 rounded-md border border-input bg-background/60 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:w-64"
            />
          </form>
          {isPending ? (
            <>
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-9 w-24" />
              <span className="sr-only">Checking your session…</span>
            </>
          ) : user ? (
            <>
              <CartLink userId={user.id} />
              <NotificationBell />
              <Link
                href={profileHrefForRole((user as { role?: string }).role)}
                aria-label={`Profile (${user.name})`}
                className="flex max-w-44 items-center gap-2 rounded-md text-sm font-medium text-foreground/80 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent font-display text-xs font-bold text-accent-foreground"
                >
                  {getInitials(user.name)}
                </span>
                <span className="truncate">{user.name}</span>
              </Link>
              <Button
                variant="ghost"
                loading={signingOut}
                disabled={signingOut}
                onClick={handleSignOut}
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          {user ? <CartLink userId={user.id} /> : null}
          <NotificationBell />
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="relative block h-5 w-5" aria-hidden="true">
              <span
                className={cn(
                  "absolute left-0 top-[5px] h-0.5 w-5 rounded bg-current transition-transform duration-200",
                  open && "translate-y-[3px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 top-[13px] h-0.5 w-5 rounded bg-current transition-transform duration-200",
                  open && "-translate-y-[3px] -rotate-45",
                )}
              />
            </span>
          </Button>
        </div>
      </nav>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <ul className="space-y-1 px-4 py-4 sm:px-6">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-2.5 text-base font-medium text-foreground/80 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {navCategories && navCategories.length > 0 ? (
                <li className="px-3 pt-4">
                  <h3 className="text-sm font-semibold">Categories</h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {navCategories.map((category) => (
                      <li key={category.id}>
                        <Link
                          href={`/explore?category=${encodeURIComponent(category.slug)}`}
                          onClick={() => setOpen(false)}
                          className="inline-block rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {category.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : null}
              {isPending ? (
                <li className="px-3 pt-3" role="status">
                  <Skeleton className="h-11 w-full" />
                  <span className="sr-only">Checking your session…</span>
                </li>
              ) : user ? (
                <li className="space-y-2 px-3 pt-3">
                  <p className="truncate text-sm text-muted-foreground">
                    Signed in as {user.email}
                  </p>
                  <Button variant="outline" className="w-full" asChild>
                    <Link
                      href={profileHrefForRole((user as { role?: string }).role)}
                      onClick={() => setOpen(false)}
                    >
                      Profile
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <Link
                      href={dashboardHrefForRole((user as { role?: string }).role)}
                      onClick={() => setOpen(false)}
                    >
                      My Dashboard
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/wishlist" onClick={() => setOpen(false)}>
                      Wishlist
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    loading={signingOut}
                    disabled={signingOut}
                    onClick={handleSignOut}
                  >
                    Sign out
                  </Button>
                </li>
              ) : (
                <li className="flex gap-2 px-3 pt-3">
                  <Button variant="outline" className="flex-1" asChild>
                    <Link href="/login" onClick={() => setOpen(false)}>
                      Sign in
                    </Link>
                  </Button>
                  <Button className="flex-1" asChild>
                    <Link href="/signup" onClick={() => setOpen(false)}>
                      Get started
                    </Link>
                  </Button>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
