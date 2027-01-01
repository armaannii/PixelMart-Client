import type { NextConfig } from "next";

const LOOPBACK_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/;

function isLoopbackHost(hostname: string): boolean {
  return LOOPBACK_HOST.test(hostname) || hostname.endsWith(".localhost");
}

/**
 * Same-origin API proxy for cross-site deployments.
 *
 * When NEXT_PUBLIC_API_URL points at a non-loopback API origin (the deployed
 * setup), browser calls would carry the session cookie cross-site — browsers
 * that block third-party cookies then drop it and the user stays a guest
 * after a successful sign-in. To make the cookie first-party, the client
 * calls its own origin under /api/* (see resolveApiBaseUrl in
 * src/lib/auth-client.ts) and these rewrites proxy to the API origin.
 *
 * The proxy target comes from API_PROXY_TARGET when set (read at BUILD
 * time — rewrites are baked into the build manifest), otherwise it is
 * derived from NEXT_PUBLIC_API_URL itself. Loopback API URLs (local dev)
 * never get rewrites and are always called directly.
 */
function resolveProxyTarget(): string {
  const explicit = process.env.API_PROXY_TARGET?.replace(/\/+$/, "");
  if (explicit) return explicit;

  const configured = process.env.NEXT_PUBLIC_API_URL ?? "";
  if (!configured || configured === "same-origin") return "";
  try {
    const url = new URL(configured);
    return isLoopbackHost(url.hostname) ? "" : url.origin;
  } catch {
    return "";
  }
}

const apiProxyTarget = resolveProxyTarget();

const nextConfig: NextConfig = apiProxyTarget
  ? {
      async rewrites() {
        return [
          {
            source: "/api/auth/:path*",
            destination: `${apiProxyTarget}/api/auth/:path*`,
          },
          {
            source: "/api/v1/:path*",
            destination: `${apiProxyTarget}/api/v1/:path*`,
          },
        ];
      },
    }
  : {};

export default nextConfig;
