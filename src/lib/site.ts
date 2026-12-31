export const SITE_NAME = "PixelMart";
export const SITE_DESCRIPTION =
  "PixelMart — a multi-vendor marketplace for premium digital products: UI kits, templates, icons, fonts, and source files from independent sellers.";

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}
