import type { ProductCardData } from "@/components/product/product-card";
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

function apiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1").replace(/\/+$/, "");
}

async function cartRequest(path: string, init?: RequestInit): Promise<CartData> {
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

  let payload: { data?: CartData; message?: string } = {};
  try {
    payload = await response.json();
  } catch {
    // fall through to the status-based error below
  }

  if (!response.ok || !payload.data) {
    throw new Error(payload.message || "Cart request failed. Please try again.");
  }
  return payload.data;
}

export function fetchCart(): Promise<CartData> {
  return cartRequest("/cart");
}

export function addToCart(productId: string): Promise<CartData> {
  return cartRequest("/cart/items", {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
}

export function removeFromCart(productId: string): Promise<CartData> {
  return cartRequest(`/cart/items/${productId}`, { method: "DELETE" });
}
