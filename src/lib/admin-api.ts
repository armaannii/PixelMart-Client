import { fetchAccessToken } from "@/lib/auth-client";
import type { OrderDetail, OrderSummary } from "@/lib/cart-api";
import type { PaginatedResult } from "@/lib/server-api";
import type { ProductCardData } from "@/components/product/product-card";

export interface AdminOverview {
  users: { total: number; admins: number; sellers: number; buyers: number };
  products: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
    archived: number;
  };
  orders: { pendingPayment: number; paid: number };
  verifiedRevenue: number;
  sellerApplications: { pending: number };
  reviews: { total: number; published: number; hidden: number };
}

export interface AdminMonthlyPoint {
  month: string;
  label: string;
  registrations: number;
  salesCount: number;
  revenue: number;
}

export interface CategoryDistributionItem {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  accountStatus: string;
  avatarUrl: string | null;
  phone: string | null;
  publishedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOrder extends OrderSummary {
  paymentStatus: string;
  itemCount: number;
}

export interface AdminPayment {
  orderId: string;
  orderNumber: string;
  orderStatus: string;
  buyerName: string;
  buyerEmail: string;
  transaction: {
    provider: string;
    transactionId: string;
    gatewayReference?: string | null;
    status: string;
    amount: number;
    currency: string;
    failureReason?: string | null;
    initiatedAt: string;
    completedAt?: string | null;
  };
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

export function fetchAdminOverview(): Promise<AdminOverview> {
  return authorizedRequest<AdminOverview>("/admin/stats/overview");
}

export function fetchAdminMonthly(months = 6): Promise<AdminMonthlyPoint[]> {
  return authorizedRequest<AdminMonthlyPoint[]>(`/admin/stats/monthly?months=${months}`);
}

export function fetchCategoryDistribution(): Promise<CategoryDistributionItem[]> {
  return authorizedRequest<CategoryDistributionItem[]>("/admin/stats/category-distribution");
}

export function fetchAdminUsers(params: {
  page?: number;
  limit?: number;
  role?: string;
  accountStatus?: string;
  search?: string;
}): Promise<PaginatedResult<AdminUser>> {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));
  if (params.role && params.role !== "all") query.set("role", params.role);
  if (params.accountStatus && params.accountStatus !== "all")
    query.set("accountStatus", params.accountStatus);
  if (params.search?.trim()) query.set("search", params.search.trim());
  return authorizedRequest<PaginatedResult<AdminUser>>(`/admin/users?${query.toString()}`);
}

export function changeUserRole(id: string, role: string): Promise<AdminUser> {
  return authorizedRequest<AdminUser>(`/admin/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export function changeUserAccountStatus(id: string, accountStatus: string): Promise<AdminUser> {
  return authorizedRequest<AdminUser>(`/admin/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ accountStatus }),
  });
}

export function fetchAdminProducts(params: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}): Promise<PaginatedResult<ProductCardData>> {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.search?.trim()) query.set("search", params.search.trim());
  return authorizedRequest<PaginatedResult<ProductCardData>>(`/products/admin?${query.toString()}`);
}

export function approveProduct(id: string): Promise<ProductCardData> {
  return authorizedRequest<ProductCardData>(`/products/admin/${id}/approve`, { method: "PATCH" });
}

export function rejectProduct(id: string, reason: string): Promise<ProductCardData> {
  return authorizedRequest<ProductCardData>(`/products/admin/${id}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
}

export function archiveProduct(id: string): Promise<ProductCardData> {
  return authorizedRequest<ProductCardData>(`/products/admin/${id}/archive`, { method: "PATCH" });
}

export function deleteAdminProduct(id: string): Promise<unknown> {
  return authorizedRequest<unknown>(`/products/admin/${id}`, { method: "DELETE" });
}

export function fetchAdminOrders(params: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}): Promise<PaginatedResult<AdminOrder>> {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.search?.trim()) query.set("search", params.search.trim());
  return authorizedRequest<PaginatedResult<AdminOrder>>(`/admin/orders?${query.toString()}`);
}

export function fetchAdminOrder(id: string): Promise<OrderDetail> {
  return authorizedRequest<OrderDetail>(`/admin/orders/${id}`);
}

export function fetchAdminPayments(params: {
  page?: number;
  limit?: number;
  provider?: string;
  status?: string;
  search?: string;
}): Promise<PaginatedResult<AdminPayment>> {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 10));
  if (params.provider && params.provider !== "all") query.set("provider", params.provider);
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.search?.trim()) query.set("search", params.search.trim());
  return authorizedRequest<PaginatedResult<AdminPayment>>(`/admin/payments?${query.toString()}`);
}
