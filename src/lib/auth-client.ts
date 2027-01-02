import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * Official Better Auth client (React) configured for the Express API.
 * Better Auth serves at <API origin>/api/auth/* (its conventional base path),
 * while domain endpoints use NEXT_PUBLIC_API_URL (…/api/v1).
 * The JWT client plugin adds `authClient.token()` for Express API tokens.
 */
const LOOPBACK_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/;

function isLoopbackHost(hostname: string): boolean {
  return LOOPBACK_HOST.test(hostname) || hostname.endsWith(".localhost");
}

/**
 * Resolves the API base URL (including /api/v1). When the configured API host
 * and the page host are both loopback but differ (e.g. page on 127.0.0.1:3000,
 * API configured as localhost:5000), the page hostname wins otherwise the
 * browser treats API calls as cross-site and drops the Lax session cookie,
 * so sign-in appears to succeed but the user stays a guest.
 */
export function resolveApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "http://localhost:5000/api/v1";
  // NEXT_PUBLIC_API_URL="same-origin" (or explicitly empty) enables
  // same-origin mode: browser calls go to this origin's /api/* and Next
  // rewrites proxy them to the deployed API (see next.config.ts), so
  // session cookies are first-party and never blocked as third-party.
  if (configured === "" || configured === "same-origin") {
    return typeof window !== "undefined"
      ? `${window.location.origin}/api/v1`
      : "http://localhost:5000/api/v1";
  }
  const url = new URL(configured);
  if (typeof window !== "undefined") {
    if (!isLoopbackHost(url.hostname)) {
      // Deployed API on another site: call the page's own origin instead and
      // let Next rewrites proxy to the API (see next.config.ts). The session
      // cookie then stays first-party and is never blocked as third-party.
      return `${window.location.origin}/api/v1`;
    }
    if (isLoopbackHost(window.location.hostname) && url.hostname !== window.location.hostname) {
      url.hostname = window.location.hostname;
    }
  }
  return url.toString().replace(/\/+$/, "");
}

const authBaseUrl = new URL(resolveApiBaseUrl()).origin;

export const authClient = createAuthClient({
  baseURL: authBaseUrl,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

/** Fetches a short-lived JWT for calling protected Express API routes. */
export async function fetchAccessToken(): Promise<string | null> {
  const { data, error } = await authClient.token();
  if (error || !data?.token) return null;
  return data.token;
}
