import { fetchAccessToken } from "@/lib/auth-client";

/** Base URL of the versioned API (client-side; NEXT_PUBLIC_* is inlined at build). */
export function apiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1").replace(/\/+$/, "");
}

/**
 * Authenticated API call shared by the browser data modules: attaches the
 * short-lived JWT, sends JSON unless the body is FormData, unwraps the
 * standard `{ data }` envelope, and throws the server's message on failure.
 */
export async function authorizedRequest<T>(path: string, init?: RequestInit): Promise<T> {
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
