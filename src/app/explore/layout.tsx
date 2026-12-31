import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SITE_DESCRIPTION, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Explore Digital Products",
  description:
    "Search approved UI kits, templates, icons, fonts and source files from independent sellers on PixelMart.",
  alternates: { canonical: "/explore" },
  openGraph: {
    type: "website",
    title: "Explore Digital Products | PixelMart",
    description: SITE_DESCRIPTION,
    url: `${siteUrl()}/explore`,
  },
};

export default function ExploreLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
