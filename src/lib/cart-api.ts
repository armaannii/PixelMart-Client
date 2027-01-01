import type { ProductCardData } from "@/components/product/product-card";
import type { PaginatedResult } from "@/lib/server-api";
import { apiBaseUrl, authorizedRequest } from "@/lib/api-client";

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

export type PaymentProvider = "stripe";

export interface PaymentMethodAvailability {
  provider: PaymentProvider;
  available: boolean;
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

export function initiateOrderPayment(orderId: string): Promise<InitiatePaymentResult> {
  return authorizedRequest<InitiatePaymentResult>("/payments/initiate", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
}

/** Public gateway availability (no secrets involved). */
export async function fetchPaymentMethods(): Promise<PaymentMethodAvailability[]> {
  const response = await fetch(`${apiBaseUrl()}/payments/methods`, { cache: "no-store" });
  if (!response.ok) return [];
  const payload = (await response.json()) as { data?: PaymentMethodAvailability[] };
  return payload.data ?? [];
}

export interface MyOrdersFilters {
  status?: string;
  search?: string;
  from?: string;
  to?: string;
}

export function fetchMyOrders(
  page = 1,
  limit = 10,
  filters: MyOrdersFilters = {},
): Promise<PaginatedResult<OrderSummary>> {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (filters.status) query.set("status", filters.status);
  if (filters.search?.trim()) query.set("search", filters.search.trim());
  if (filters.from) query.set("from", filters.from);
  if (filters.to) query.set("to", filters.to);
  return authorizedRequest<PaginatedResult<OrderSummary>>(`/orders/me?${query.toString()}`);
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
