/**
 * Whether a dashboard nav item is active for the current path. Section
 * roots (e.g. /dashboard/buyer) match exactly. When sibling hrefs are
 * provided, the LONGEST matching href wins — so /dashboard/seller/products/new
 * highlights only "Add Product", not also "My Products" (/dashboard/seller/products),
 * while nested pages like /dashboard/seller/products/:id/edit still
 * highlight "My Products".
 */
export function isNavActive(pathname: string, href: string, allHrefs?: string[]): boolean {
  const matches = (candidate: string): boolean => {
    if (/^\/dashboard\/[^/]+$/.test(candidate)) return pathname === candidate;
    return pathname === candidate || pathname.startsWith(`${candidate}/`);
  };

  if (!matches(href)) return false;
  if (!allHrefs) return true;

  const winner = allHrefs
    .filter(matches)
    .sort((a, b) => b.length - a.length)[0];
  return winner === href;
}
