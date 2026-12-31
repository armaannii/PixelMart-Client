import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Private/account routes must never be indexed by search engines. */
const PRIVATE_PREFIXES = [
  "/dashboard",
  "/admin",
  "/cart",
  "/checkout",
  "/orders",
  "/wishlist",
  "/compare",
  "/login",
  "/signup",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPrivate = PRIVATE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const response = NextResponse.next();
  if (isPrivate) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/cart",
    "/checkout/:path*",
    "/orders",
    "/wishlist",
    "/compare",
    "/login",
    "/signup",
  ],
};
