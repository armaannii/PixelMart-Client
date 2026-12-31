/**
 * Whether a dashboard nav item is active for the current path. Section
 * roots (e.g. /dashboard/buyer) match exactly so nested pages don't also
 * highlight the overview item; other items match their sub-paths too.
 */
export function isNavActive(pathname: string, href: string): boolean {
  if (/^\/dashboard\/[^/]+$/.test(href)) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
