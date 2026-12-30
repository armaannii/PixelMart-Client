"use client";

import { Clock, Package, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { SellerApplicationStatusBadge } from "@/components/seller-applications/status-badge";
import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { ProductCardSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { fetchAccessToken, useSession } from "@/lib/auth-client";
import {
  fetchMySellerApplications,
  type SellerApplicationSummary,
} from "@/lib/seller-applications-api";
import type { ProductCardData } from "@/components/product/product-card";
import type { PaginatedResult } from "@/lib/server-api";

const statusStyles: Record<string, string> = {
  Approved: "bg-accent text-accent-foreground border-transparent",
  Pending: "bg-secondary text-secondary-foreground border-transparent",
  Rejected: "bg-destructive/10 text-destructive border-transparent",
  Archived: "bg-muted text-muted-foreground border-transparent",
};

export default function SellerDashboardPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [role, setRole] = useState<string | null>(null);
  const [latestApplication, setLatestApplication] = useState<SellerApplicationSummary | null>(null);
  const [products, setProducts] = useState<PaginatedResult<ProductCardData> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await fetchAccessToken();
      if (!token) throw new Error("Your session has expired. Please sign in again.");

      const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1").replace(
        /\/+$/,
        "",
      );
      const headers = { Authorization: `Bearer ${token}` };

      const meResponse = await fetch(`${apiBase}/auth/me`, { headers });
      const mePayload = await meResponse.json();
      if (!meResponse.ok) throw new Error(mePayload.message || "Could not load your account.");
      const currentRole = mePayload.data.role as string;
      setRole(currentRole);

      if (currentRole !== "Seller") {
        const mine = await fetchMySellerApplications().catch(() => null);
        setLatestApplication(mine?.applications[0] ?? null);
        return;
      }

      const productsResponse = await fetch(`${apiBase}/products/seller?limit=100`, { headers });
      const productsPayload = await productsResponse.json();
      if (!productsResponse.ok)
        throw new Error(productsPayload.message || "Could not load your products.");
      setProducts(productsPayload.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Dashboard could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace("/login?returnTo=%2Fdashboard%2Fseller");
      return;
    }
    if (session?.user) {
      void load();
    }
  }, [load, router, session?.user, sessionPending]);

  if (sessionPending || loading) {
    return (
      <Container className="py-10 sm:py-14">
        <div role="status" className="grid gap-5 sm:grid-cols-3">
          <span className="sr-only">Loading seller dashboard…</span>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-10 sm:py-14">
        <ErrorState
          title="Dashboard unavailable"
          description={error}
          action={
            <Button variant="outline" onClick={() => void load()}>
              Try again
            </Button>
          }
        />
      </Container>
    );
  }

  if (role !== "Seller") {
    return (
      <Container className="py-10 sm:py-14">
        <div className="mx-auto max-w-2xl">
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Seller dashboard</h1>
          {latestApplication?.status === "pending" ? (
            <section className="mt-8 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
                  <Clock className="size-5 text-primary" aria-hidden="true" />
                  Application under review
                </h2>
                <SellerApplicationStatusBadge status="pending" />
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Your application for{" "}
                <strong className="text-foreground">{latestApplication.storeName}</strong> is
                waiting for an admin review. The seller dashboard unlocks as soon as it is approved.
              </p>
              <Button variant="outline" className="mt-5" asChild>
                <Link href="/sell">View application status</Link>
              </Button>
            </section>
          ) : (
            <section className="mt-8 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
              <h2 className="font-display text-2xl font-extrabold tracking-tight">Sellers only</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {latestApplication?.status === "rejected"
                  ? `Your last application was rejected: ${latestApplication.rejectionReason ?? "no reason given"}. You can apply again from the seller page.`
                  : "Only approved sellers can access this dashboard. Apply to become a seller to get started."}
              </p>
              <Button className="mt-5" asChild>
                <Link href="/sell">Apply to become a seller</Link>
              </Button>
            </section>
          )}
        </div>
      </Container>
    );
  }

  const items = products?.items ?? [];
  const approvedCount = items.filter((p) => p.status === "Approved").length;
  const pendingCount = items.filter((p) => p.status === "Pending").length;
  const totalSales = items.reduce((sum, p) => sum + (p.totalSales ?? 0), 0);
  const stats = [
    { icon: Package, label: "Your products", value: String(products?.total ?? items.length) },
    { icon: Clock, label: "Pending review", value: String(pendingCount) },
    { icon: TrendingUp, label: "Approved", value: String(approvedCount) },
    { icon: Star, label: "Total sales", value: totalSales.toLocaleString() },
  ];

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        Seller dashboard
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
        Your catalogue at a glance. Products stay hidden from buyers until an admin approves them.
      </p>

      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-5 shadow-card">
            <stat.icon className="size-5 text-primary" aria-hidden="true" />
            <p className="mt-3 font-display text-3xl font-extrabold tracking-tight">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <section aria-labelledby="seller-products-heading" className="mt-12">
        <h2
          id="seller-products-heading"
          className="font-display text-2xl font-extrabold tracking-tight"
        >
          Your products
        </h2>
        {items.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="No products yet"
              description="Products you add will appear here with their review status."
            />
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {items.map((product) => (
              <li
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-bold">{product.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {typeof product.category === "object" && product.category?.name
                      ? product.category.name
                      : "Digital product"}
                    {" · "}
                    {(product.totalSales ?? 0).toLocaleString()} sales
                    {product.rating ? ` · ${product.rating.toFixed(1)} rating` : ""}
                  </p>
                </div>
                <Badge variant="outline" className={statusStyles[product.status ?? ""] ?? ""}>
                  {product.status}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}
