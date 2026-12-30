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

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api/v1` | API base for data fetching and the Better Auth client (auth endpoints are derived as `<origin>/api/auth`) |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Canonical frontend origin |
| `NEXT_PUBLIC_APP_NAME` | `PixelMart` | Display name |

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | `next dev` |
| `npm run build` | Production build (32 routes) |
| `npm run start` | `next start` |
| `npm run lint` | ESLint (Next flat config) |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run format` / `format:check` | Prettier write / check |

## Pages

- **Storefront**: `/` (hero search, showcase, featured/trending/recent, creators, reviews,
  why PixelMart, how it works, seller CTA), `/explore` (MongoDB-backed search/filters/sort/
  pagination synced to the URL), `/products/[slug]` (gallery, buy panel, seller card,
  verified reviews + write/edit/delete), `/recommendations` (Gemini-powered discovery),
  `/compare` (side-by-side comparison), `/wishlist`, `/orders`
- **Commerce**: `/cart`, `/checkout` (order review → SSLCommerz/Stripe redirect),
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
[`tailwind.config.ts`](./tailwind.config.ts): warm paper background, charcoal surfaces,
electric violet primary, coral accents; Manrope display + Inter body type. shadcn/ui
primitives are in `src/components/ui/` (button, input, textarea, label, select, badge,
skeleton); feature components are grouped under `src/components/` by area
(home, product, explore, seller, buyer/admin pages, auth, downloads, reviews, wishlist,
compare, notifications, layout, feedback, motion, sections).

Accessibility/responsiveness conventions: labelled form controls with `aria-invalid` and
described-by errors, visible focus rings, `role="status"`/`role="alert"` on async regions,
skip-to-content link, skeleton/empty/error states per section, and
`prefers-reduced-motion` support in Motion reveals and CSS transitions.

## Notes

- Auth uses the official Better Auth React client with the JWT plugin
  ([`src/lib/auth-client.ts`](./src/lib/auth-client.ts)); protected API calls fetch a
  short-lived JWT via `authClient.token()` and send it as a Bearer token. Role/ownership
  decisions are always re-checked server-side from MongoDB.
- Product images are seller-hosted (plain `<img>`), so no image-optimizer host allow-list
  is required; private files are never exposed — downloads are signed URLs issued by the API.
