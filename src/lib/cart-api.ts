import type { ProductCardData } from "@/components/product/product-card";
import type { PaginatedResult } from "@/lib/server-api";
import { fetchAccessToken } from "@/lib/auth-client";

export interface CartItem {
  productId: string;
  quantity: number;
  addedAt: string;
  product: ProductCardData | null;
}

export interface CartData {
  items: CartItem[];
  count: number;
  subtotal: number;
}

export interface OrderItemSummary {
  productId: string;
  title: string;
  slug: string | null;
  coverImageUrl: string | null;
  categoryName: string | null;
  sellerId: string;
  sellerName: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  buyerName: string;
  buyerEmail: string;
  items: OrderItemSummary[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  currency: string;
  customerNote: string | null;
  paidAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InitiatePaymentResult {
  redirectUrl: string | null;
  transactionId: string;
  orderId: string;
  provider?: string;
}

export type PaymentProvider = "sslcommerz" | "stripe";

export interface PaymentMethodAvailability {
  provider: PaymentProvider;
  available: boolean;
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

export function fetchCart(): Promise<CartData> {
  return authorizedRequest<CartData>("/cart");
}

export function addToCart(productId: string): Promise<CartData> {
  return authorizedRequest<CartData>("/cart/items", {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
}

export function removeFromCart(productId: string): Promise<CartData> {
  return authorizedRequest<CartData>(`/cart/items/${productId}`, { method: "DELETE" });
}

export function createCheckoutOrder(customerNote?: string): Promise<OrderSummary> {
  return authorizedRequest<OrderSummary>("/orders/checkout", {
    method: "POST",
    body: JSON.stringify(customerNote?.trim() ? { customerNote: customerNote.trim() } : {}),
  });
}

export function initiateOrderPayment(
  orderId: string,
  provider: PaymentProvider = "sslcommerz",
): Promise<InitiatePaymentResult> {
  return authorizedRequest<InitiatePaymentResult>("/payments/initiate", {
    method: "POST",
    body: JSON.stringify({ orderId, provider }),
  });
}

/** Public gateway availability (no secrets involved). */
export async function fetchPaymentMethods(): Promise<PaymentMethodAvailability[]> {
  const response = await fetch(`${apiBaseUrl()}/payments/methods`, { cache: "no-store" });
  if (!response.ok) return [];
  const payload = (await response.json()) as { data?: PaymentMethodAvailability[] };
  return payload.data ?? [];
}

export function fetchMyOrders(page = 1, limit = 10): Promise<PaginatedResult<OrderSummary>> {
  return authorizedRequest<PaginatedResult<OrderSummary>>(`/orders/me?page=${page}&limit=${limit}`);
}

export interface OrderDetail extends OrderSummary {
  paymentTransactions: Array<{
    provider: string;
    transactionId: string;
    gatewayReference: string | null;
    status: string;
    amount: number;
    currency: string;
    failureReason: string | null;
    initiatedAt: string;
    completedAt: string | null;
  }>;
  downloadEvents: Array<{ productId: string; downloadedAt: string }>;
}

export function fetchMyOrder(id: string): Promise<OrderDetail> {
  return authorizedRequest<OrderDetail>(`/orders/me/${id}`);
}
