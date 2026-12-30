import { fetchAccessToken } from "@/lib/auth-client";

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

export interface DownloadAccess {
  canDownload: boolean;
  orderId: string | null;
  orderNumber: string | null;
}

export interface GeneratedDownload {
  downloadUrl: string;
  expiresAt: string;
  fileName: string | null;
}

export function fetchDownloadAccess(productId: string): Promise<DownloadAccess> {
  return authorizedRequest<DownloadAccess>(`/downloads/${productId}/access`);
}

export function generateDownloadUrl(productId: string): Promise<GeneratedDownload> {
  return authorizedRequest<GeneratedDownload>(`/downloads/${productId}`);
}
