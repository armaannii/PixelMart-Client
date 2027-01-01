import type { NextConfig } from "next";

/**
 * Optional same-origin API proxy for deployments where the client and API
 * live on different sites (cross-site cookies get blocked by some browsers,
 * which makes sign-in appear to succeed but the user stays a guest).
 *
 * Enable by setting API_PROXY_TARGET to the deployed API origin (read at
 * BUILD time — rewrites are baked into the build manifest) and building the
 * client with NEXT_PUBLIC_API_URL=same-origin so browser calls go to the
 * page's own origin under /api/*. When unset, no rewrites are added and the
 * client talks to NEXT_PUBLIC_API_URL directly (local dev).
 */
const apiProxyTarget = process.env.API_PROXY_TARGET?.replace(/\/+$/, "");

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
