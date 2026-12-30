import type { ProductCardData } from "@/components/product/product-card";

export interface ProductRecommendation {
  product: ProductCardData;
  explanation: string;
}

export interface RecommendationResponse {
  query: string;
  recommendations: ProductRecommendation[];
}

function apiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1").replace(/\/+$/, "");
}

export async function fetchAiRecommendations(
  query: string,
  limit = 6,
): Promise<RecommendationResponse> {
  const response = await fetch(`${apiBaseUrl()}/ai/recommendations`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, limit }),
  });

  let payload: { data?: RecommendationResponse; message?: string } = {};
  try {
    payload = await response.json();
  } catch {
    // fall through to status-based error
  }

  if (!response.ok || !payload.data) {
    throw new Error(payload.message || "AI recommendations are unavailable right now.");
  }
  return payload.data;
}
