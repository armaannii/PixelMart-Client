/**
 * PixelMart logo mark: pixel-stepped document & pointer in PixelMart green.
 * Used in the navbar, footer, and favicon (src/app/icon.svg).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="PixelMart logo">
      <path
        fill="#87E64B"
        d="M7.5 11.2c0-1 .7-1.7 1.7-1.7h2.7c.9 0 1.4-.5 1.4-1.4V6.2c0-1 .7-1.7 1.7-1.7h5.5v5.7h-5.2c-.9 0-1.4.5-1.4 1.4v2c0 1-.7 1.7-1.7 1.7H9.2c-1 0-1.7-.7-1.7-1.7v-2.4Z"
      />
      <path
        fill="#87E64B"
        d="M20.5 10.5h6v11c0 1.1-.9 2-2 2h-8v4.6c0 .7-.8 1-1.3.5L4.7 18.1c-.5-.5-.2-1.3.5-1.3h15.3v-6.3Z"
      />
      <path
        fill="#4EA81C"
        d="M20.5 4.5l6 6h-4.5c-.9 0-1.5-.6-1.5-1.5V4.5Z"
      />
    </svg>
  );
}
