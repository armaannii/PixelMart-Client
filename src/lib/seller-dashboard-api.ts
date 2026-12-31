import { fetchAccessToken } from "@/lib/auth-client";
import type { ProductCardData } from "@/components/product/product-card";
import type { PaginatedResult } from "@/lib/server-api";

export interface SellerOverview {
  products: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
    archived: number;
  };
  earnings: { gross: number; commission: number; net: number };
  salesCount: number;
  averageRating: number;
  reviewsCount: number;
}

export interface MonthlySalesPoint {
  month: string;
  label: string;
  gross: number;
  commission: number;
  net: number;
  salesCount: number;
}

export interface BestSellingProduct {
  productId: string;
  name: string | null;
  slug: string | null;
  thumbnailUrl: string | null;
  unitsSold: number;
  gross: number;
  commission: number;
  net: number;
}

export interface SellerSale {
  id: string;
  orderNumber: string;
  date: string;
  status: string;
  buyerName: string;
  buyerEmail: string;
  items: Array<{
    productId: string;
    title: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  gross: number;
  commission: number;
  net: number;
}

export interface SellerReviewsData {
  summary: {
    averageRating: number;
    totalReviews: number;
    distribution: Record<number, number>;
  };
  reviews: PaginatedResult<{
    id: string;
    rating: number;
    title: string | null;
    body: string;
    verifiedPurchase: boolean;
    helpfulCount: number;
    createdAt: string;
    buyer: { id: string; name: string | null } | null;
    product: {
      id: string;
      name: string | null;
      slug?: string | null;
      thumbnailUrl?: string | null;
    } | null;
  }>;
}

export interface UploadedImageResult {
  url: string;
}

export interface UploadedFileResult {
  storageKey: string;
  fileName: string;
  fileType: string;
  fileSize: number;
}

function apiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1").replace(/\/+$/, "");
}

async function authorizedRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await fetchAccessToken();
  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const response = await fetch(`${apiBaseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.body && !(init.body instanceof FormData)
        ? { "content-type": "application/json" }
        : {}),
      ...init?.headers,
    },
  });

  let payload: { data?: T; message?: string } = {};
  try {
    payload = await response.json();
  } catch {
    // fall through to status-based error
  }

  if (!response.ok || payload.data === undefined) {
    throw new Error(payload.message || "Request failed. Please try again.");
  }
  return payload.data;
}

export function fetchSellerOverview(): Promise<SellerOverview> {
  return authorizedRequest<SellerOverview>("/seller/stats/overview");
}

export function fetchSellerMonthly(months = 6): Promise<MonthlySalesPoint[]> {
  return authorizedRequest<MonthlySalesPoint[]>(`/seller/stats/monthly?months=${months}`);
}

export function fetchSellerBestSelling(limit = 5): Promise<BestSellingProduct[]> {
  return authorizedRequest<BestSellingProduct[]>(`/seller/stats/best-selling?limit=${limit}`);
}

export function fetchSellerSales(page = 1, limit = 10): Promise<PaginatedResult<SellerSale>> {
  return authorizedRequest<PaginatedResult<SellerSale>>(
    `/seller/sales?page=${page}&limit=${limit}`,
  );
}

export function fetchSellerReviews(page = 1, limit = 10): Promise<SellerReviewsData> {
  return authorizedRequest<SellerReviewsData>(`/seller/reviews?page=${page}&limit=${limit}`);
}

export function fetchSellerProducts(params: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}): Promise<PaginatedResult<ProductCardData>> {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 20));
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.search?.trim()) query.set("search", params.search.trim());
  return authorizedRequest<PaginatedResult<ProductCardData>>(
    `/products/seller?${query.toString()}`,
  );
}

export function fetchSellerProduct(id: string): Promise<ProductCardData> {
  return authorizedRequest<ProductCardData>(`/products/seller/${id}`);
}

export function createSellerProduct(payload: Record<string, unknown>): Promise<ProductCardData> {
  return authorizedRequest<ProductCardData>("/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSellerProduct(
  id: string,
  payload: Record<string, unknown>,
): Promise<ProductCardData> {
  return authorizedRequest<ProductCardData>(`/products/seller/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteSellerProduct(id: string): Promise<unknown> {
  return authorizedRequest<unknown>(`/products/seller/${id}`, { method: "DELETE" });
}

export function uploadProductImage(file: File): Promise<UploadedImageResult> {
  const formData = new FormData();
  formData.append("image", file);
  return authorizedRequest<UploadedImageResult>("/uploads/image", {
    method: "POST",
    body: formData,
  });
}

interface PresignedUploadResult {
  uploadUrl: string;
  storageKey: string;
  expiresAt: string;
}

/**
 * Direct-to-storage upload: request a short-lived presigned PUT URL scoped to
 * this seller, upload the file bytes straight to storage (never through the
 * API server), then ask the server to verify the object exists before the
 * key is associated with a product. Orphaned objects from failed saves are
 * simply never referenced by any product.
 */
export async function uploadProductFile(
  file: File,
  productId?: string,
): Promise<UploadedFileResult> {
  const presigned = await authorizedRequest<PresignedUploadResult>("/uploads/presign", {
    method: "POST",
    body: JSON.stringify({
      fileName: file.name,
      fileType: file.type || "application/octet-stream",
      fileSize: file.size,
      ...(productId ? { productId } : {}),
    }),
  });

  const putResponse = await fetch(presigned.uploadUrl, {
    method: "PUT",
    headers: { "content-type": file.type || "application/octet-stream" },
    body: file,
  });
  if (!putResponse.ok) {
    throw new Error("Product file upload to storage failed. Please try again.");
  }

  return authorizedRequest<UploadedFileResult>("/uploads/verify", {
    method: "POST",
    body: JSON.stringify({ storageKey: presigned.storageKey }),
  });
}

export function updateSellerProfile(input: {
  name?: string;
  avatarUrl?: string;
  bio?: string;
  phone?: string;
}): Promise<Record<string, unknown>> {
  return authorizedRequest<Record<string, unknown>>("/auth/me", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}
