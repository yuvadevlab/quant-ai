/**
 * @file packages/ui/src/components/QuantSparkline.tsx
 * @description Lightweight decorative SVG polyline sparkline for metric tiles and index cards.
 */

import { ValueTone } from "@quant-ai/shared-types";

export interface QuantSparklineProps {
  readonly values: readonly number[];
  readonly tone?: ValueTone;
  readonly width?: number;
  readonly height?: number;
  readonly ariaLabel?: string;
}

function getStrokeColor(tone?: ValueTone): string {
  if (tone === ValueTone.POSITIVE) return "var(--success)";
  if (tone === ValueTone.NEGATIVE) return "var(--destructive)";
  return "var(--chart-actual, var(--primary))";
}

export function QuantSparkline({
  values,
  tone,
  width = 68,
  height = 22,
  ariaLabel,
}: QuantSparklineProps) {
  const stroke = getStrokeColor(tone);
  if (values.length < 2) {
    const midY = (height / 2).toFixed(1);
    return (
      <svg
        className="qa-sparkline"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : true}
      >
        <line
          x1="1"
          y1={midY}
          x2={width - 1}
          y2={midY}
          stroke="var(--border)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const padY = 2.5;
  const innerH = height - padY * 2;
  const points = values
    .map((val, idx) => {
      const x = (idx / (values.length - 1)) * width;
      const y = height - padY - ((val - min) / span) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      className="qa-sparkline"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
