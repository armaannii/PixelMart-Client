import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { formatNumber } from "@/lib/format";
import { fetchApiData } from "@/lib/server-api";

interface MarketplaceStats {
  totalSales: number;
  approvedProducts: number;
  creators: number;
  categories: number;
}

/**
 * Metric moment: one oversized real aggregate (units sold across the
 * catalogue) with supporting live counts. Rendered only when the stats
 * endpoint answers — never hardcoded numbers.
 */
export async function MetricMoment() {
  const stats = await fetchApiData<MarketplaceStats>("/creators/marketplace-stats");
  if (!stats || stats.totalSales <= 0) return null;

  return (
    <section aria-labelledby="metric-moment-heading" className="border-t border-border bg-card/60">
      <Container className="py-16 text-center sm:py-20">
        <Reveal>
          <h2 id="metric-moment-heading" className="sr-only">
            Marketplace activity
          </h2>
          <p
            aria-hidden="true"
            className="font-display text-6xl font-extrabold tracking-tight text-primary sm:text-7xl lg:text-8xl"
          >
            {formatNumber(stats.totalSales)}
          </p>
          <p className="mx-auto mt-3 max-w-xl text-balance text-lg leading-8 text-muted-foreground">
            digital products sold through PixelMart by independent creators
          </p>
          <dl className="mx-auto mt-10 flex max-w-2xl flex-wrap items-start justify-center gap-x-12 gap-y-6">
            <div>
              <dt className="sr-only">Approved products</dt>
              <dd className="font-display text-2xl font-extrabold tracking-tight">
                {formatNumber(stats.approvedProducts)}
              </dd>
              <dd className="mt-1 text-sm text-muted-foreground">approved products</dd>
            </div>
            <div>
              <dt className="sr-only">Creators</dt>
              <dd className="font-display text-2xl font-extrabold tracking-tight">
                {formatNumber(stats.creators)}
              </dd>
              <dd className="mt-1 text-sm text-muted-foreground">independent creators</dd>
            </div>
            <div>
              <dt className="sr-only">Categories</dt>
              <dd className="font-display text-2xl font-extrabold tracking-tight">
                {formatNumber(stats.categories)}
              </dd>
              <dd className="mt-1 text-sm text-muted-foreground">categories</dd>
            </div>
          </dl>
        </Reveal>
      </Container>
    </section>
  );
}
