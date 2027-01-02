import type { ProductCardData } from "@/components/product/product-card";

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FeaturedCreator {
  id: string;
  name: string;
  avatarUrl: string | null;
  bio: string | null;
  verified?: boolean;
  publishedCount: number;
  totalSales: number;
}

export interface PublicReview {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
  buyer: { id: string; name: string | null; avatarUrl?: string | null } | null;
  product: { id: string; name: string | null; slug?: string; thumbnailUrl?: string | null } | null;
}

export type ProductList = PaginatedResult<ProductCardData>;

export interface SellerProfile {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  bio: string | null;
  verified?: boolean;
  memberSince: string | null;
  publishedCount: number;
  totalSales: number;
}

export interface ProductDetails {
  product: ProductCardData;
  seller: SellerProfile | null;
  reviews: PublicReview[];
}

function apiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1").replace(/\/+$/, "");
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

/**
 * Fetches from the PixelMart API on the server (never cached across requests,
 * so the homepage always reflects current database state). Returns null on
 * any failure so callers can render an error state instead of crashing.
 */
export async function fetchApiData<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${apiBaseUrl()}${path}`, { cache: "no-store" });
    if (!response.ok) return null;
    const envelope = (await response.json()) as ApiEnvelope<T>;
    return envelope.data ?? null;
  } catch (error) {
    // Server-side only diagnostic (values are URL path + error name, no secrets).
    console.error(
      `[server-api] fetch failed for ${path}: ${error instanceof Error ? error.message : "unknown error"}`,
    );
    return null;
  }
}
