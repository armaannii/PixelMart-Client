import { fetchAccessToken } from "@/lib/auth-client";
import type { ProductCardData } from "@/components/product/product-card";
import type { PaginatedResult } from "@/lib/server-api";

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
      ...(init?.body ? { "content-type": "application/json" } : {}),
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

async function publicRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl()}${path}`, { cache: "no-store" });
  let payload: { data?: T; message?: string } = {};
  try {
    payload = await response.json();
  } catch {
    // fall through
  }
  if (!response.ok || payload.data === undefined) {
    throw new Error(payload.message || "Request failed. Please try again.");
  }
  return payload.data;
}

// --- Wishlist ---
export interface WishlistData {
  items: ProductCardData[];
  count: number;
  productIds: string[];
}

export function fetchWishlist(): Promise<WishlistData> {
  return authorizedRequest<WishlistData>("/wishlist");
}

export function addToWishlist(productId: string): Promise<WishlistData> {
  return authorizedRequest<WishlistData>("/wishlist/items", {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
}

export function removeFromWishlist(productId: string): Promise<WishlistData> {
  return authorizedRequest<WishlistData>(`/wishlist/items/${productId}`, { method: "DELETE" });
}

// --- Compare ---
export interface CompareResult {
  products: ProductCardData[];
  missingIds: string[];
}

export function fetchCompareProducts(ids: string[]): Promise<CompareResult> {
  return publicRequest<CompareResult>(`/compare?ids=${encodeURIComponent(ids.join(","))}`);
}

// --- Notifications ---
export interface NotificationItem {
  id: string;
  type: string;
  productId: string;
  message: string;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationsData {
  items: NotificationItem[];
  unreadCount: number;
  total: number;
}

export function fetchNotifications(limit = 10): Promise<NotificationsData> {
  return authorizedRequest<NotificationsData>(`/notifications/me?limit=${limit}`);
}

export function markNotificationRead(id: string): Promise<unknown> {
  return authorizedRequest<unknown>(`/notifications/me/${id}/read`, { method: "PATCH" });
}

export function markAllNotificationsRead(): Promise<unknown> {
  return authorizedRequest<unknown>("/notifications/me/read-all", { method: "PATCH" });
}

// --- Seller verification ---
export interface SellerVerificationRequestInput {
  portfolioUrl?: string;
  websiteUrl?: string;
  notes: string;
}

export interface SellerVerificationSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  accountStatus: string;
  avatarUrl: string | null;
  bio: string | null;
  verificationStatus: string;
  verificationPortfolioUrl: string | null;
  verificationWebsiteUrl: string | null;
  verificationNotes: string | null;
  verificationRejectionReason: string | null;
  verificationReviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function requestSellerVerification(input: SellerVerificationRequestInput) {
  return authorizedRequest<Record<string, unknown>>("/seller/verification/request", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listSellerVerifications(params: {
  status?: string;
  search?: string;
  page: number;
}): Promise<PaginatedResult<SellerVerificationSummary>> {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", "10");
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.search?.trim()) query.set("search", params.search.trim());
  return authorizedRequest<PaginatedResult<SellerVerificationSummary>>(
    `/admin/seller-verifications?${query.toString()}`,
  );
}

export function approveSellerVerification(id: string): Promise<SellerVerificationSummary> {
  return authorizedRequest<SellerVerificationSummary>(`/admin/seller-verifications/${id}/approve`, {
    method: "PATCH",
  });
}

export function rejectSellerVerification(
  id: string,
  reason: string,
): Promise<SellerVerificationSummary> {
  return authorizedRequest<SellerVerificationSummary>(`/admin/seller-verifications/${id}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
}
