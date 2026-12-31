/** Formats a numeric amount as localized currency (USD unless specified). */
export function formatPrice(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
}
