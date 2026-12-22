"use client";

/**
 * @file apps/web/src/features/overview/components/IndexChartSvg.tsx
 * @description SVG plot surface, Y-axis ticks, dashed reference lines, and hover tooltip for IndexChartCard.
 */

import type { MouseEvent } from "react";
import { ChartRange } from "@quant-ai/shared-types";
import { formatChartNum, type ChartGeometry } from "./index-chart.geometry";

export interface IndexChartSvgProps {
  readonly symbol: string;
  readonly range: string;
  readonly interval: string | null;
  readonly activeModeLabel: string;
  readonly gradientId: string;
  readonly strokeColor: string;
  readonly geometry: ChartGeometry;
  readonly hoverIndex: number | null;
  readonly onHoverChange: (index: number | null) => void;
}

export function IndexChartSvg({
  symbol,
  range,
  interval,
  activeModeLabel,
  gradientId,
  strokeColor,
  geometry,
  hoverIndex,
  onHoverChange,
}: IndexChartSvgProps) {
  const hovered = hoverIndex !== null ? (geometry.coords[hoverIndex] ?? null) : null;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (geometry.coords.length < 2) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    onHoverChange(Math.round(ratio * (geometry.coords.length - 1)));
  };

  return (
    <>
      <div className="qa-chart-frame">
        <div className="qa-chart-y-axis" aria-hidden="true">
          {geometry.yTicks.map((tick) => (
            <span key={tick.value.toFixed(2)}>
              {tick.value.toLocaleString("en-IN", {
                minimumFractionDigits: symbol === "VIX" ? 2 : 0,
                maximumFractionDigits: symbol === "VIX" ? 2 : 0,
              })}
            </span>
          ))}
        </div>
        <div
          className="qa-chart-plot"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => onHoverChange(null)}
        >
          {hovered ? (
            <div
              className="qa-chart-tooltip"
              style={{
                left: `${Math.max(10, Math.min(90, (hovered.x / geometry.width) * 100))}%`,
              }}
            >
              <div className="qa-chart-tooltip-price">{formatChartNum(hovered.close)}</div>
              <div className="qa-chart-tooltip-date">{hovered.date}</div>
            </div>
          ) : null}
          <svg
            className="qa-chart-svg"
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={`${symbol} ${activeModeLabel} closing price chart`}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
                <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
              </linearGradient>
            </defs>
            {geometry.yTicks.map((tick) => (
              <line
                key={tick.y.toFixed(1)}
                x1="0"
                y1={tick.y.toFixed(1)}
                x2={geometry.width}
                y2={tick.y.toFixed(1)}
                stroke="var(--border)"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            ))}
            {range === ChartRange.D1 && !interval && geometry.prevCloseY !== null ? (
              <line
                x1="0"
                y1={geometry.prevCloseY.toFixed(1)}
                x2={geometry.width}
                y2={geometry.prevCloseY.toFixed(1)}
                stroke="var(--muted-foreground)"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
            ) : null}
            <path d={geometry.areaPath} fill={`url(#${gradientId})`} />
            <path
              d={geometry.linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {hovered ? (
              <>
                <line
                  x1={hovered.x.toFixed(1)}
                  y1="0"
                  x2={hovered.x.toFixed(1)}
                  y2={geometry.height}
                  stroke="var(--muted-foreground)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={hovered.x.toFixed(1)}
                  cy={hovered.y.toFixed(1)}
                  r="4.5"
                  fill={strokeColor}
                  stroke="var(--card)"
                  strokeWidth="2"
                />
              </>
            ) : null}
          </svg>
        </div>
      </div>
      <div className="qa-chart-x-axis" aria-hidden="true">
        {geometry.xTicks.map((tick) => (
          <span key={tick.key}>{tick.label}</span>
        ))}
      </div>
    </>
  );
}
