import type { MonthlySalesPoint } from "@/lib/seller-dashboard-api";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Lightweight accessible SVG bar chart of monthly net earnings (with sales counts). */
export function MonthlyChart({ data }: { data: MonthlySalesPoint[] }) {
  const width = 640;
  const height = 220;
  const padding = { top: 24, right: 12, bottom: 28, left: 12 };
  const chartHeight = height - padding.top - padding.bottom;
  const max = Math.max(1, ...data.map((point) => point.net));
  const barWidth = (width - padding.left - padding.right) / Math.max(1, data.length);

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Monthly net earnings chart"
        className="w-full"
      >
        {[0.25, 0.5, 0.75, 1].map((fraction) => {
          const y = padding.top + chartHeight * (1 - fraction);
          return (
            <line
              key={fraction}
              x1={padding.left}
              x2={width - padding.right}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
          );
        })}
        {data.map((point, index) => {
          const barHeight = Math.max(2, (point.net / max) * chartHeight);
          const x = padding.left + index * barWidth + barWidth * 0.22;
          const y = padding.top + chartHeight - barHeight;
          return (
            <g key={point.month}>
              <title>{`${point.label} ${point.month}: net ${formatMoney(point.net)} (${point.salesCount} sales)`}</title>
              <rect
                x={x}
                y={y}
                width={barWidth * 0.56}
                height={barHeight}
                rx="4"
                className="fill-primary transition-all duration-500"
              />
              <text
                x={x + barWidth * 0.28}
                y={height - 8}
                textAnchor="middle"
                className="fill-current text-[11px] font-medium opacity-70"
              >
                {point.label}
              </text>
            </g>
          );
        })}
      </svg>
      <ul className="sr-only">
        {data.map((point) => (
          <li key={point.month}>
            {point.label}: net earnings {formatMoney(point.net)}, {point.salesCount} sales
          </li>
        ))}
      </ul>
    </div>
  );
}
