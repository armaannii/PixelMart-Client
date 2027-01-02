"use client";
import { isNavActive } from "@/lib/navigation";

import {
  Clock,
  Download,
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { SellerApplicationStatusBadge } from "@/components/seller-applications/status-badge";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import {
  fetchCurrentUser,
  fetchMySellerApplications,
  type SellerApplicationSummary,
} from "@/lib/seller-applications-api";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
  { label: "Add Product", href: "/dashboard/seller/products/new", icon: PlusCircle },
  { label: "My Products", href: "/dashboard/seller/products", icon: Package },
  { label: "Sales", href: "/dashboard/seller/sales", icon: ShoppingBag },
  { label: "My Purchases", href: "/dashboard/seller/purchases", icon: Download },
  { label: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
  { label: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
  { label: "Profile", href: "/dashboard/seller/profile", icon: UserRound },
];

const NAV_HREFS = navItems.map((item) => item.href);

export default function SellerDashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending: sessionPending } = useSession();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [latestApplication, setLatestApplication] = useState<SellerApplicationSummary | null>(null);

  const checkAccess = useCallback(async () => {
    try {
      const current = await fetchCurrentUser();
      if (current.role === "Seller") {
        setAllowed(true);
        return;
      }
      setAllowed(false);
      const mine = await fetchMySellerApplications().catch(() => null);
      setLatestApplication(mine?.applications[0] ?? null);
    } catch {
      setAllowed(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
      return;
    }
    if (session?.user) {
      void checkAccess();
    }
  }, [checkAccess, pathname, router, session?.user, sessionPending]);

  if (sessionPending || allowed === null) {
    return (
      <Container className="py-10 sm:py-14">
        <div role="status" className="space-y-4">
          <span className="sr-only">Loading seller dashboard…</span>
          <Skeleton className="h-10 w-72" aria-hidden="true" />
          <Skeleton className="h-40 w-full" aria-hidden="true" />
          <Skeleton className="h-40 w-full" aria-hidden="true" />
        </div>
      </Container>
    );
  }

  if (!allowed) {
    return (
      <Container className="py-10 sm:py-14">
        <div
          className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
          role="alert"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="font-display text-3xl font-extrabold tracking-tight">
              Seller dashboard
            </h1>
            {latestApplication ? (
              <SellerApplicationStatusBadge status={latestApplication.status} />
            ) : null}
          </div>
          <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-muted-foreground">
            <Clock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {latestApplication?.status === "pending"
              ? `Your application for “${latestApplication.storeName}” is waiting for admin review. The dashboard unlocks as soon as it is approved.`
              : latestApplication?.status === "rejected"
                ? `Your last application was rejected${latestApplication.rejectionReason ? `: ${latestApplication.rejectionReason}` : ""}. You can apply again from the seller page.`
                : "Only approved sellers can access this dashboard. Apply to become a seller to get started."}
          </p>
          <Button className="mt-5" asChild>
            <Link href="/sell">Go to seller application</Link>
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <div className="lg:grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] border-r border-border bg-card lg:flex lg:flex-col">
        <nav aria-label="Seller dashboard" className="flex-1 space-y-1 overflow-y-auto p-4">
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
          <nav aria-label="Seller dashboard" className="flex gap-2 overflow-x-auto px-4 py-3">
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
