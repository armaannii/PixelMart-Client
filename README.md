# PixelMart Client

Next.js (App Router) storefront and dashboards for PixelMart: TypeScript, Tailwind CSS,
shadcn/ui components, and Motion animation. See the [root README](../README.md) for the
full product overview and [`../PROJECT_PLAN.md`](../PROJECT_PLAN.md) for architecture docs.

## Setup

Prerequisites: Node.js 22.12+ (24 recommended), npm, and the PixelMart API running
(see [`../server`](../server)).

```powershell
copy .env.example .env.local   # NEXT_PUBLIC_API_URL defaults to http://localhost:5000/api/v1
npm install
npm run dev                    # http://localhost:3000
```

> `NEXT_PUBLIC_*` variables are inlined at build time — set them **before**
> `npm run build` for production builds.

## Environment variables

| Variable               | Default                        | Purpose                                                                                                   |
| ---------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`  | `http://localhost:5000/api/v1` | API base for data fetching and the Better Auth client (auth endpoints are derived as `<origin>/api/auth`) |
| `NEXT_PUBLIC_APP_URL`  | `http://localhost:3000`        | Canonical frontend origin                                                                                 |
| `NEXT_PUBLIC_APP_NAME` | `PixelMart`                    | Display name                                                                                              |

## Scripts

| Script                            | Description                  |
| --------------------------------- | ---------------------------- |
| `npm run dev`                     | `next dev`                   |
| `npm run build`                   | Production build (32 routes) |
| `npm run start`                   | `next start`                 |
| `npm run lint`                    | ESLint (Next flat config)    |
| `npm run typecheck`               | `tsc --noEmit` (strict)      |
| `npm run format` / `format:check` | Prettier write / check       |

## Pages

- **Storefront**: `/` (hero search, showcase, featured/trending/recent, creators, reviews,
  why PixelMart, how it works, seller CTA), `/explore` (MongoDB-backed search/filters/sort/
  pagination synced to the URL), `/products/[slug]` (gallery, buy panel, seller card,
  verified reviews + write/edit/delete), `/recommendations` (Gemini-powered discovery),
  `/compare` (side-by-side comparison), `/wishlist`, `/orders`
- **Commerce**: `/cart`, `/checkout` (order review → Stripe Checkout redirect),
  `/checkout/result` (re-fetches the order by JWT and shows DB-confirmed status)
- **Auth**: `/login`, `/signup` (email/password + Google; `returnTo` preservation, password
  policy checklist, inline errors, toasts — no email verification or password reset flows)
- **Buyer dashboard** (`/dashboard/buyer`): overview, purchases with transaction details,
  reviews (eligible + own CRUD), profile
- **Seller dashboard** (`/dashboard/seller`): overview with charts, add/edit products with
  image + private-file uploads, my products, sales, earnings (gross/10% commission/90% net),
  reviews, profile with seller-verification request/status
- **Admin** (`/dashboard/admin` + `/admin/applications`, `/admin/reviews`): dynamic overview
  (counts, verified revenue, monthly registrations & revenue chart, category distribution),
  users (role/block management with sole-admin protection), seller applications,
  seller verifications, product moderation, orders, payments

## Design system & components

Tokens live in [`src/app/globals.css`](./src/app/globals.css) (shadcn CSS variables) and
[`tailwind.config.ts`](./tailwind.config.ts): cool porcelain background, ink-navy surfaces,
Envato-style green primary (#87e64b, dark text), amber-gold accents; Space Grotesk display + Inter body type. shadcn/ui
primitives are in `src/components/ui/` (button, input, textarea, label, select, badge,
skeleton); feature components are grouped under `src/components/` by area
(home, product, explore, seller, buyer/admin pages, auth, downloads, reviews, wishlist,
compare, notifications, layout, feedback, motion, sections).

Accessibility/responsiveness conventions: labelled form controls with `aria-invalid` and
described-by errors, visible focus rings, `role="status"`/`role="alert"` on async regions,
skip-to-content link, skeleton/empty/error states per section, and
`prefers-reduced-motion` support in Motion reveals and CSS transitions.

## Shared client utilities & components

Browser data modules share one authenticated-fetch helper and formatting utilities —
don't copy them per feature:

- [`src/lib/api-client.ts`](./src/lib/api-client.ts) — `apiBaseUrl()` + `authorizedRequest()`
  (JWT attach, JSON/FormData handling, `{ data }` envelope unwrap). Server components
  keep using `fetchApiData` from [`src/lib/server-api.ts`](./src/lib/server-api.ts), which
  intentionally stays free of browser auth imports.
- [`src/lib/format.ts`](./src/lib/format.ts) — `formatPrice` (USD default; pass `"BDT"` or a
  record currency explicitly), `formatDate`, `formatNumber`, `formatFileSize`,
  `getInitials`, `getDiscountPercent`.
- [`src/lib/navigation.ts`](./src/lib/navigation.ts) — `isNavActive()` for dashboard nav
  highlighting; [`src/lib/use-auth-redirect.ts`](./src/lib/use-auth-redirect.ts) —
  `useRedirectIfAuthenticated()` for login/signup.
- Shared UI: `StarRating` (`components/product/star-rating.tsx`, `rounded` prop for
  fractional ratings), `PaginationControls` (`components/ui/pagination-controls.tsx`) for
  dashboard/admin lists, and `FieldError`/`FormError` (`components/auth/auth-shell.tsx`)
  for all forms including the seller product form.
- Route loading skeletons: `explore/loading.tsx`, `products/[slug]/loading.tsx`,
  `dashboard/loading.tsx`. The navbar shows signed-in users a cart shortcut with the
  live item count, and the comparison bar syncs across browser tabs via `storage` events.

## Notes

- Auth uses the official Better Auth React client with the JWT plugin
  ([`src/lib/auth-client.ts`](./src/lib/auth-client.ts)); protected API calls fetch a
  short-lived JWT via `authClient.token()` and send it as a Bearer token. Role/ownership
  decisions are always re-checked server-side from MongoDB.
- Product images are seller-hosted (plain `<img>`), so no image-optimizer host allow-list
  is required; private files are never exposed — downloads are signed URLs issued by the API.
- Seller product files upload directly to storage via short-lived presigned PUT URLs
  (`/uploads/presign` → storage → `/uploads/verify`); the API server never proxies file bytes.

## SEO

- Root metadata with title template, OpenGraph/Twitter cards, and canonical URLs
  (`src/app/layout.tsx`, base from `NEXT_PUBLIC_SITE_URL`).
- `src/app/sitemap.ts` lists public routes plus every approved product slug read live
  from the API; `src/app/robots.ts` allows public pages and disallows account areas.
- Product pages emit per-product metadata and JSON-LD `Product` structured data
  (offer + aggregate rating when reviews exist).
- Dashboards, cart, checkout, orders, wishlist, compare, and auth pages are
  `noindex` via dashboard layout metadata and an `X-Robots-Tag` middleware header
  (`src/middleware.ts`).
- Explore, sell, and recommendations pages have their own metadata layouts; the
  homepage emits `WebSite` JSON-LD with a search action, and `src/app/manifest.ts`
  provides web-app manifest metadata.

## E2E tests (Playwright)

```bash
npm run test:e2e   # builds against a local mock API, then runs Chromium specs
```

Specs cover the homepage shell, explore listing/empty state against the mock API
(`e2e/mock-api.mjs`), signup/login client validation, and the unauthenticated
dashboard redirect. No real credentials or charges are involved.
