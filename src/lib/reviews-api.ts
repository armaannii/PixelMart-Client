import { fetchAccessToken } from "@/lib/auth-client";
import type { PaginatedResult, PublicReview } from "@/lib/server-api";

export type ReviewSummary = PublicReview & {
  status: string;
  moderationReason?: string | null;
};

export interface ReviewEligibility {
  productId: string;
  isOwnProduct: boolean;
  verifiedPurchase: boolean;
  orderId: string | null;
  existingReview: ReviewSummary | null;
  canReview: boolean;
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

export function fetchMyReviews(productId?: string): Promise<ReviewSummary[]> {
  const query = productId ? `?productId=${productId}` : "";
  return authorizedRequest<ReviewSummary[]>(`/reviews/me${query}`);
}

export function fetchReviewEligibility(productId: string): Promise<ReviewEligibility> {
  return authorizedRequest<ReviewEligibility>(`/reviews/me/product/${productId}`);
}

export function createReview(input: {
  productId: string;
  rating: number;
  title?: string;
  body: string;
}): Promise<ReviewSummary> {
  return authorizedRequest<ReviewSummary>("/reviews", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateReview(
  reviewId: string,
  input: { rating?: number; title?: string; body?: string },
): Promise<ReviewSummary> {
  return authorizedRequest<ReviewSummary>(`/reviews/${reviewId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteReview(reviewId: string): Promise<unknown> {
  return authorizedRequest<unknown>(`/reviews/${reviewId}`, { method: "DELETE" });
}

export function listAdminReviews(params: {
  status?: string;
  search?: string;
  page: number;
}): Promise<PaginatedResult<ReviewSummary>> {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", "10");
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.search?.trim()) query.set("search", params.search.trim());
  return authorizedRequest<PaginatedResult<ReviewSummary>>(`/reviews/admin?${query.toString()}`);
}

export function moderateReview(
  reviewId: string,
  action: "hide" | "publish",
  reason?: string,
): Promise<ReviewSummary> {
  return authorizedRequest<ReviewSummary>(`/reviews/admin/${reviewId}/moderate`, {
    method: "PATCH",
    body: JSON.stringify(reason?.trim() ? { action, reason: reason.trim() } : { action }),
  });
}

export function removeReviewByAdmin(reviewId: string, reason: string): Promise<ReviewSummary> {
  return authorizedRequest<ReviewSummary>(`/reviews/admin/${reviewId}`, {
    method: "DELETE",
    body: JSON.stringify({ reason }),
  });
}
