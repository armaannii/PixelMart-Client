import type { MetadataRoute } from "next";

import type { ProductCardData } from "@/components/product/product-card";
import { fetchApiData, type PaginatedResult } from "@/lib/server-api";
import { siteUrl } from "@/lib/site";

/** Public routes plus every approved product currently in the database. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/explore`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/sell`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/recommendations`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
  ];

  const products = await fetchApiData<PaginatedResult<ProductCardData>>("/products?limit=100");
  const productRoutes: MetadataRoute.Sitemap = (products?.items ?? [])
    .filter((product) => product.slug)
    .map((product) => ({
      url: `${base}/products/${product.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  return [...staticRoutes, ...productRoutes];
}
