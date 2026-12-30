import { fetchAccessToken } from "@/lib/auth-client";
import type { OrderSummary } from "@/lib/cart-api";

export interface BuyerOverview {
  totalPurchases: number;
  totalSpent: number;
  downloadableProducts: number;
  totalReviews: number;
  recentPurchases: OrderSummary[];
  recentDownloads: Array<{
    productId: string;
    productName: string | null;
    thumbnailUrl: string | null;
    orderNumber: string;
    downloadedAt: string;
  }>;
}

export interface EligibleProduct {
  productId: string;
  name: string | null;
  slug: string | null;
  thumbnailUrl: string | null;
  price: number | null;
  discountPrice: number | null;
  sellerName: string | null;
  orderId: string;
  orderNumber: string;
  purchasedAt: string;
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

export function fetchBuyerOverview(): Promise<BuyerOverview> {
  return authorizedRequest<BuyerOverview>("/buyer/stats/overview");
}

export function fetchEligibleProducts(): Promise<EligibleProduct[]> {
  return authorizedRequest<EligibleProduct[]>("/buyer/eligible-products");
}
