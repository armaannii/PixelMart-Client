import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { ExploreFilters, type ExploreFilterValues } from "@/components/explore/explore-filters";
import { ExploreSort } from "@/components/explore/explore-sort";
import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { ProductGridSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchApiData, type PaginatedResult, type ProductList } from "@/lib/server-api";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

interface CategorySummary {
  id: string;
  name: string;
  slug: string;
}

interface ExploreParams {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  minRating: string;
  fileType: string;
  sort: string;
  page: number;
}

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function parseParams(raw: Record<string, string | string[] | undefined>): ExploreParams {
  const page = Number.parseInt(firstValue(raw.page), 10);
  const sort = firstValue(raw.sort);
  return {
    search: firstValue(raw.search),
    category: firstValue(raw.category),
    minPrice: firstValue(raw.minPrice),
    maxPrice: firstValue(raw.maxPrice),
    minRating: firstValue(raw.minRating),
    fileType: firstValue(raw.fileType),
    sort: ["newest", "price-asc", "price-desc", "rating", "totalSales"].includes(sort)
      ? sort
      : "newest",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

function buildApiQuery(params: ExploreParams): string {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", String(PAGE_SIZE));
  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.minPrice) query.set("minPrice", params.minPrice);
  if (params.maxPrice) query.set("maxPrice", params.maxPrice);
  if (params.minRating) query.set("minRating", params.minRating);
  if (params.fileType) query.set("fileType", params.fileType);
  if (params.sort !== "newest") query.set("sort", params.sort);
  return query.toString();
}

function buildPageHref(params: ExploreParams, page: number): string {
  const query = new URLSearchParams(buildApiQuery({ ...params, page }));
  query.delete("limit");
  const value = query.toString();
  return value ? `/explore?${value}` : "/explore";
}

async function Results({ params }: { params: ExploreParams }) {
  const data = await fetchApiData<ProductList>(`/products?${buildApiQuery(params)}`);

  if (data === null) {
    return (
      <ErrorState
        title="Products unavailable"
        description="Search results could not be loaded. Please try again."
        action={
          <Button variant="outline" asChild>
            <Link href="/explore">Try again</Link>
          </Button>
        }
      />
    );
  }

  if (data.items.length === 0) {
    return (
      <>
        <EmptyState
          title="No products match your filters"
          description="Try a different keyword, widen the price range, or clear the filters to see everything."
          action={
            <Button variant="outline" asChild>
              <Link href="/explore">Clear all filters</Link>
            </Button>
          }
        />
        <Pagination params={params} result={data} />
      </>
    );
  }

  return (
    <>
      <ProductGrid products={data.items} />
      <Pagination params={params} result={data} />
    </>
  );
}

function Pagination({
  params,
  result,
}: {
  params: ExploreParams;
  result: PaginatedResult<unknown>;
}) {
  const { page, totalPages, total, limit } = result;
  if (totalPages <= 1) {
    return (
      <p className="mt-6 text-sm text-muted-foreground" role="status">
        Showing {result.items.length} of {total} products · Page {page} of {totalPages} · {limit}{" "}
        per page
      </p>
    );
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (value) => value === 1 || value === totalPages || Math.abs(value - page) <= 2,
  );
  const visiblePages = pages.filter((value, index) => index === 0 || value - pages[index - 1] > 1);

  return (
    <nav aria-label="Pagination" className="mt-10">
      <p className="mb-4 text-sm text-muted-foreground" role="status">
        {total} products · Page {page} of {totalPages} · {limit} per page
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {page > 1 ? (
          <Button variant="outline" size="sm" asChild>
            <Link href={buildPageHref(params, page - 1)} aria-label="Previous page">
              <ChevronLeft className="size-4" aria-hidden="true" />
              Prev
            </Link>
          </Button>
        ) : null}
        {visiblePages.map((value, index) => (
          <span key={value} className="inline-flex items-center gap-2">
            {index > 0 && value - visiblePages[index - 1] > 1 ? (
              <span aria-hidden="true" className="px-1 text-muted-foreground">
                …
              </span>
            ) : null}
            {value === page ? (
              <span
                aria-current="page"
                className="inline-flex size-9 items-center justify-center rounded-md bg-primary font-display text-sm font-bold text-primary-foreground"
              >
                {value}
              </span>
            ) : (
              <Link
                href={buildPageHref(params, value)}
                aria-label={`Page ${value}`}
                className={cn(
                  "inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-sm font-semibold shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
              >
                {value}
              </Link>
            )}
          </span>
        ))}
        {page < totalPages ? (
          <Button variant="outline" size="sm" asChild>
            <Link href={buildPageHref(params, page + 1)} aria-label="Next page">
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        ) : null}
      </div>
    </nav>
  );
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseParams(await searchParams);
  const filterValues: ExploreFilterValues = {
    search: params.search,
    category: params.category,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    minRating: params.minRating,
    fileType: params.fileType,
  };

  const [categoriesData, fileTypes] = await Promise.all([
    fetchApiData<PaginatedResult<CategorySummary>>("/categories?limit=100"),
    fetchApiData<string[]>("/products/filters"),
  ]);

  const queryKey = buildApiQuery(params);

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
            Explore products
          </h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Search approved digital products by name, description, or tag — then narrow the results
            by category, price, rating, and file type.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/recommendations">Try AI recommendations</Link>
        </Button>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
          <ExploreFilters
            key={queryKey}
            initial={filterValues}
            sort={params.sort}
            categories={categoriesData?.items ?? []}
            fileTypes={fileTypes ?? []}
          />
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="status">
              {params.search ? `Results for “${params.search}”` : "Showing approved products"}
            </p>
            <Suspense fallback={<Skeleton className="h-10 w-44" aria-hidden="true" />}>
              <ExploreSort value={params.sort} />
            </Suspense>
          </div>

          <Suspense key={queryKey} fallback={<ProductGridSkeleton count={PAGE_SIZE} />}>
            <Results params={params} />
          </Suspense>
        </div>
      </div>
    </Container>
  );
}
