import { authorizedRequest } from "@/lib/api-client";
import type { OrderSummary } from "@/lib/cart-api";

export interface BuyerOverview {
  totalPurchases: number;
  totalSpent: number;
  downloadableProducts: number;
  totalReviews: number;
  wishlistCount: number;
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

export function fetchBuyerOverview(): Promise<BuyerOverview> {
  return authorizedRequest<BuyerOverview>("/buyer/stats/overview");
}

export function fetchEligibleProducts(): Promise<EligibleProduct[]> {
  return authorizedRequest<EligibleProduct[]>("/buyer/eligible-products");
}
