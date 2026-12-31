/** Formats a numeric amount as localized currency (USD unless specified). */
export function formatPrice(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
}

/**
 * Whole-percent discount of `discountPrice` relative to `price`
 * (0 when there is no valid discounted price).
 */
export function getDiscountPercent(price: number, discountPrice?: number | null): number {
  if (typeof discountPrice !== "number" || discountPrice < 0 || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

/** Formats an ISO date string as a medium localized date (e.g. "Jan 5, 2026"). */
export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

/** Formats a whole number with thousands separators (e.g. 1,234). */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

/** Formats a byte count as B/KB/MB, or null when unknown. */
export function formatFileSize(bytes?: number | null): string | null {
  if (typeof bytes !== "number") return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Uppercase initials (first letters of the first two words) for avatars. */
export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
