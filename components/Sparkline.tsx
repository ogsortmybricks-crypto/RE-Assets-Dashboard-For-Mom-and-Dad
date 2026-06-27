// A tiny dependency-free SVG bar chart for cash-flow history.
// Positive bars are emerald, negative bars are rose, drawn around a zero axis.

export function Sparkline({
  values,
  width = 120,
  height = 36,
}: {
  values: number[];
  width?: number;
  height?: number;
}) {
  if (!values.length) {
    return <div className="text-xs text-slate-400">No history</div>;
  }

  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const zeroY = height - ((0 - min) / range) * height;

  const gap = 2;
  const barWidth = (width - gap * (values.length - 1)) / values.length;

  return (
    <svg width={width} height={height} role="img" aria-label="Cash flow history">
      <line
        x1={0}
        y1={zeroY}
        x2={width}
        y2={zeroY}
        stroke="#cbd5e1"
        strokeWidth={1}
      />
      {values.map((v, i) => {
        const x = i * (barWidth + gap);
        const barHeight = (Math.abs(v) / range) * height;
        const y = v >= 0 ? zeroY - barHeight : zeroY;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={Math.max(barWidth, 1)}
            height={Math.max(barHeight, 1)}
            rx={1}
            fill={v >= 0 ? "#10b981" : "#f43f5e"}
          />
        );
      })}
    </svg>
  );
}
