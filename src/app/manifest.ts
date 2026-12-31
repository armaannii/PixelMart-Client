import type { MetadataRoute } from "next";

import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

/** Web app manifest: installability metadata (name, colors, display mode). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Premium Digital Products Marketplace`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#faf7f1",
    theme_color: "#6c2bee",
    categories: ["shopping", "productivity"],
  };
}
