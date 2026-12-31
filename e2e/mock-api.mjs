// Minimal PixelMart API stub for Playwright runs (no real credentials/data).
// Server components fetch NEXT_PUBLIC_API_URL at runtime, so route
// interception alone cannot mock them — this stub serves the public reads.
import { createServer } from "node:http";

const product = {
  id: "507f1f77bcf86cd799439011",
  name: "Dashboard UI Kit",
  slug: "dashboard-ui-kit",
  description: "A complete admin dashboard UI kit with dark mode and charts.",
  category: { id: "507f1f77bcf86cd799439012", name: "UI Kits", slug: "ui-kits" },
  seller: { id: "507f1f77bcf86cd799439013", name: "Seed Seller", verified: false },
  price: 79,
  discountPrice: 59,
  effectivePrice: 59,
  status: "Approved",
  thumbnailUrl: null,
  previewImages: [],
  tags: ["dashboard", "saas"],
  rating: 5,
  reviewsCount: 1,
  totalSales: 12,
};

const categories = [{ id: "507f1f77bcf86cd799439012", name: "UI Kits", slug: "ui-kits" }];

function envelope(res, data) {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ success: true, message: "ok", data }));
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const path = url.pathname.replace(/\/+$/, "");

  if (path === "/api/v1/products") {
    const search = (url.searchParams.get("search") ?? "").toLowerCase();
    const items = search && !product.name.toLowerCase().includes(search) ? [] : [product];
    envelope(res, { items, total: items.length, page: 1, limit: 12, totalPages: 1 });
    return;
  }
  if (path === "/api/v1/categories") {
    envelope(res, {
      items: categories,
      total: categories.length,
      page: 1,
      limit: 100,
      totalPages: 1,
    });
    return;
  }
  if (path.startsWith("/api/v1/products/")) {
    envelope(res, {
      product,
      seller: {
        ...product.seller,
        avatarUrl: null,
        bio: null,
        publishedCount: 1,
        totalSales: 12,
        memberSince: null,
      },
      reviews: [],
    });
    return;
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ success: false, message: "not found", data: null }));
});

const port = Number(process.env.MOCK_API_PORT ?? 5199);
server.listen(port, "127.0.0.1", () => {
  console.log(`mock api listening on ${port}`);
});
