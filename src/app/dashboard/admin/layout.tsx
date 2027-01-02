"use client";
import { isNavActive } from "@/lib/navigation";

import {
  BadgeCheck,
  CreditCard,
  Download,
  LayoutDashboard,
  Package,
  ShieldAlert,
  ShoppingBag,
  Star,
  Store,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { fetchCurrentUser } from "@/lib/seller-applications-api";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Users", href: "/dashboard/admin/users", icon: Users },
  { label: "Seller Applications", href: "/admin/applications", icon: Store },
  { label: "Seller Verifications", href: "/dashboard/admin/verifications", icon: BadgeCheck },
  { label: "Products", href: "/dashboard/admin/products", icon: Package },
  { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
  { label: "My Purchases", href: "/dashboard/admin/purchases", icon: Download },
  { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Profile", href: "/dashboard/admin/profile", icon: UserRound },
];

const NAV_HREFS = navItems.map((item) => item.href);

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending: sessionPending } = useSession();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!session?.user) return;
    let cancelled = false;
    (async () => {
      try {
        const current = await fetchCurrentUser();
        if (!cancelled) setIsAdmin(current.role === "Admin");
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname, router, session?.user, sessionPending]);

  if (sessionPending || isAdmin === null) {
    return (
      <Container className="py-10 sm:py-14">
        <div role="status" className="space-y-4">
          <span className="sr-only">Checking admin access…</span>
          <Skeleton className="h-10 w-72" aria-hidden="true" />
          <Skeleton className="h-40 w-full" aria-hidden="true" />
        </div>
      </Container>
    );
  }

  if (!isAdmin) {
    return (
      <Container className="py-10 sm:py-14">
        <div
          className="mx-auto max-w-2xl rounded-lg border border-destructive/25 bg-destructive/[0.04] px-6 py-10 text-center"
          role="alert"
        >
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight">Admins only</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            The admin dashboard is restricted to Admin accounts. Every admin API endpoint enforces
            the same check server-side.
          </p>
          <Button variant="outline" className="mt-5" asChild>
            <Link href="/">Back to marketplace</Link>
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <div className="lg:grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] border-r border-border bg-card lg:flex lg:flex-col">
        <nav aria-label="Admin dashboard" className="flex-1 space-y-1 overflow-y-auto p-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isNavActive(pathname, item.href, NAV_HREFS) ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isNavActive(pathname, item.href, NAV_HREFS)
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground/75 hover:bg-accent hover:text-foreground",
              )}
            >
              <item.icon className="size-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-border p-4">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/explore">View marketplace</Link>
          </Button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur lg:hidden">
          <nav aria-label="Admin dashboard" className="flex gap-2 overflow-x-auto px-4 py-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isNavActive(pathname, item.href, NAV_HREFS) ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isNavActive(pathname, item.href, NAV_HREFS)
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground/80",
                )}
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        {children}
      </div>
    </div>
  );
}
