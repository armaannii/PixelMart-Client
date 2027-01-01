import type { ProductCardData } from "@/components/product/product-card";
import { apiBaseUrl, authorizedRequest } from "@/lib/api-client";

export interface ProductRecommendation {
  product: ProductCardData;
  explanation: string;
}

export interface RecommendationResponse {
  query: string;
  recommendations: ProductRecommendation[];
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

export interface AiAssistantResponse {
  answer: string;
  products: ProductCardData[];
}

export interface AiSmartSearchResponse {
  query: string;
  filters: {
    keywords: string[];
    category: string | null;
    maxPrice: number | null;
    tags: string[];
  };
  products: ProductCardData[];
  total: number;
}

export interface SellerContentInput {
  productId?: string;
  name?: string;
  categoryName?: string;
  price?: number;
  tags?: string[];
  description?: string;
  notes?: string;
}

export interface SellerContentResult {
  seoTitle: string;
  metaDescription: string;
  description: string;
  tags: string[];
  improvementTips: string[];
}

export interface ModerationReviewResult {
  product: { id: string; name: string; status?: string };
  advisory: boolean;
  riskLevel: "low" | "medium" | "high";
  flags: string[];
  explanation: string;
  recommendation: "looks_ok" | "needs_attention" | "likely_reject";
}

/** Authenticated: grounded Q&A with validated product links. */
export function askAiAssistant(query: string): Promise<AiAssistantResponse> {
  return authorizedRequest<AiAssistantResponse>("/ai/recommendations/assistant", {
    method: "POST",
    body: JSON.stringify({ query }),
  });
}

/** Authenticated: natural-language query → filters extracted server-side → real DB search. */
export function smartSearchAi(query: string): Promise<AiSmartSearchResponse> {
  return authorizedRequest<AiSmartSearchResponse>("/ai/recommendations/smart-search", {
    method: "POST",
    body: JSON.stringify({ query }),
  });
}

/** Authenticated: picks derived server-side from your wishlist/purchases; history never leaves the server. */
export function fetchPersonalizedRecommendations(
  limit = 6,
): Promise<RecommendationResponse> {
  return authorizedRequest<RecommendationResponse>(
    `/ai/recommendations/personalized?limit=${limit}`,
  );
}

/** Seller-only: draft listing content from your own fields/product for you to review before saving. */
export function generateSellerContent(input: SellerContentInput): Promise<SellerContentResult> {
  return authorizedRequest<SellerContentResult>("/ai/recommendations/seller/content", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** Admin-only: advisory moderation review of one listing's text content. */
export function reviewProductWithAi(productId: string): Promise<ModerationReviewResult> {
  return authorizedRequest<ModerationReviewResult>("/ai/recommendations/admin/moderation-review", {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
}
