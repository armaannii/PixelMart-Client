import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchApiData, type FeaturedCreator } from "@/lib/server-api";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function CreatorsSkeleton() {
  return (
    <div role="status" className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <span className="sr-only">Loading creators…</span>
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex flex-col items-center rounded-lg border border-border bg-card p-6 text-center shadow-card"
        >
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="mt-4 h-5 w-32" />
          <Skeleton className="mt-2 h-4 w-24" />
          <Skeleton className="mt-3 h-4 w-full" />
        </div>
      ))}
    </div>
  );
}

async function CreatorsContent() {
  const creators = await fetchApiData<FeaturedCreator[]>("/creators/featured?limit=4");

  if (creators === null) {
    return (
      <ErrorState
        title="Creators unavailable"
        description="Featured creators could not be loaded. Please try again."
        action={
          <Button variant="outline" asChild>
            <Link href="/">Try again</Link>
          </Button>
        }
      />
    );
  }

  if (creators.length === 0) {
    return (
      <EmptyState
        title="No featured creators yet"
        description="Creators with approved products will be featured here."
      />
    );
  }

  return (
    <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {creators.map((creator) => (
        <li
          key={creator.id}
          className="rounded-lg border border-border bg-card p-6 text-center shadow-card transition-[box-shadow,transform] duration-300 hover:shadow-lift motion-safe:hover:-translate-y-0.5"
        >
          {creator.avatarUrl ? (
            // Seller-hosted avatar: plain img avoids an optimizer host allow-list.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={creator.avatarUrl}
              alt={creator.name}
              loading="lazy"
              className="mx-auto size-16 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-accent font-display text-xl font-extrabold text-accent-foreground"
            >
              {initials(creator.name)}
            </span>
          )}
          <h3 className="mt-4 flex items-center justify-center gap-1.5 font-display text-lg font-bold tracking-tight">
            {creator.name}
            {creator.verified ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                <BadgeCheck className="size-4" aria-hidden="true" />
                <span className="sr-only">Verified seller</span>
              </span>
            ) : null}
          </h3>
          {creator.bio ? (
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
              {creator.bio}
            </p>
          ) : null}
          <p className="mt-3 text-sm font-semibold text-primary">
            {`${creator.publishedCount} published ${creator.publishedCount === 1 ? "product" : "products"}`}
          </p>
          <p className="text-xs text-muted-foreground">
            {creator.totalSales.toLocaleString()} total sales
          </p>
        </li>
      ))}
    </ul>
  );
}

export function CreatorsSection() {
  return (
    <section id="creators" className="scroll-mt-20 border-t border-border bg-card/60">
      <Container className="py-16 sm:py-20">
        <SectionHeading
          title="Featured creators"
          description="Independent makers behind the products buyers keep coming back for."
        />
        <Reveal>
          <Suspense fallback={<CreatorsSkeleton />}>
            <CreatorsContent />
          </Suspense>
        </Reveal>
      </Container>
    </section>
  );
}
