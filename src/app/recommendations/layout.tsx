import type { Metadata } from "next";
import type { ReactNode } from "react";

import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "AI Recommendations",
  description:
    "Describe what you are building and get PixelMart product recommendations matched from the live catalogue.",
  alternates: { canonical: "/recommendations" },
  openGraph: {
    type: "website",
    title: "AI Recommendations | PixelMart",
    description:
      "Describe what you are building and get product recommendations matched from the live PixelMart catalogue.",
    url: `${siteUrl()}/recommendations`,
  },
};

export default function RecommendationsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
