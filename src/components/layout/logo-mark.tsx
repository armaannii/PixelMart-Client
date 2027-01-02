/**
 * PixelMart logo mark: digital-product "pixels" (small rounded squares)
 * assembled into a "P" — the green loop is the product, the tangerine stem
 * is the download/sales tail. Used in the navbar, footer, and favicon.
 */
export function LogoMark({ className }: { className?: string }) {
  const cell = 4.6;
  const gap = 1.4;
  const x0 = 7.7;
  const y0 = 1.7;
  const at = (col: number, row: number) => ({
    x: x0 + col * (cell + gap),
    y: y0 + row * (cell + gap),
  });
  const loopCells: Array<[number, number]> = [
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
    [2, 1],
    [0, 2],
    [1, 2],
    [2, 2],
  ];
  const stemCells: Array<[number, number]> = [
    [0, 3],
    [0, 4],
  ];

  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="PixelMart logo">
      {loopCells.map(([col, row]) => (
        <rect key={`g-${col}-${row}`} {...at(col, row)} width={cell} height={cell} rx={1.4} fill="#87E64B" />
      ))}
      {stemCells.map(([col, row]) => (
        <rect key={`o-${col}-${row}`} {...at(col, row)} width={cell} height={cell} rx={1.4} fill="#FF7A1A" />
      ))}
    </svg>
  );
}
