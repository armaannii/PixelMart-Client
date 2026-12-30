import Link from "next/link";
import { Suspense } from "react";

import { ErrorState } from "@/components/feedback/error-state";
import { ProductGridSkeleton } from "@/components/feedback/skeletons";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { fetchApiData, type ProductList } from "@/lib/server-api";

async function ProductSectionContent({ queryPath }: { queryPath: string }) {
  const data = await fetchApiData<ProductList>(queryPath);

  if (data === null) {
    return (
      <ErrorState
        title="Products unavailable"
        description="This section could not be loaded. Please try again."
        action={
          <Button variant="outline" asChild>
            <Link href="/">Try again</Link>
          </Button>
        }
      />
    );
  }

  return <ProductGrid products={data.items} />;
}

export function ProductSection({
  id,
  title,
  description,
  queryPath,
  className = "",
}: {
  id?: string;
  title: string;
  description: string;
  queryPath: string;
  className?: string;
}) {
  return (
    <section id={id} className={className}>
      <Container className="py-16 sm:py-20">
        <SectionHeading
          title={title}
          description={description}
          action={
            <Button variant="outline" asChild>
              <Link href="/explore">View all</Link>
            </Button>
          }
        />
        <Reveal className="mt-10">
          <Suspense fallback={<ProductGridSkeleton count={4} />}>
            <ProductSectionContent queryPath={queryPath} />
          </Suspense>
        </Reveal>
      </Container>
    </section>
  );
}
