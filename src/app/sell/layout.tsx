import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SITE_DESCRIPTION, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sell on PixelMart",
  description:
    "Apply to sell your digital products on PixelMart and reach buyers worldwide with secure Stripe checkout.",
  alternates: { canonical: "/sell" },
  openGraph: {
    type: "website",
    title: "Sell on PixelMart",
    description: SITE_DESCRIPTION,
    url: `${siteUrl()}/sell`,
  },
};

export default function SellLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
