"use client";

import { LayoutDashboard, Package, Star, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
  { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: Package },
  { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
  { label: "Profile", href: "/dashboard/buyer/profile", icon: UserRound },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard/buyer") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function BuyerDashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, pathname, router, session?.user]);

  if (isPending || !session?.user) {
    return (
      <Container className="py-10 sm:py-14">
        <div role="status" className="space-y-4">
          <span className="sr-only">Loading your dashboard…</span>
          <Skeleton className="h-10 w-72" aria-hidden="true" />
          <Skeleton className="h-40 w-full" aria-hidden="true" />
        </div>
      </Container>
    );
  }

  return (
    <div className="lg:grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] border-r border-border bg-card lg:flex lg:flex-col">
        <nav aria-label="Buyer dashboard" className="flex-1 space-y-1 overflow-y-auto p-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive(pathname, item.href)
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
            <Link href="/explore">Continue shopping</Link>
          </Button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur lg:hidden">
          <nav aria-label="Buyer dashboard" className="flex gap-2 overflow-x-auto px-4 py-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive(pathname, item.href)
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
