/**
 * PixelMart logo mark: a single green pixel — one square, standing
 * for one digital product in the marketplace. Used in the navbar, footer,
 * and favicon (src/app/icon.svg).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="PixelMart logo">
      <rect x="4" y="4" width="24" height="24" fill="#87E64B" />
    </svg>
  );
}
