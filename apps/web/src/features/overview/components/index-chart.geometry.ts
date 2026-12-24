/**
 * @file apps/web/src/features/overview/components/index-chart.geometry.ts
 * @description Pure SVG geometry, tick generation, and number formatting helpers for IndexChartCard.
 */

import { UI_COPY } from "@/lib/ui-copy";

export interface HistoryPoint {
  readonly date: string;
  readonly open?: number;
  readonly high?: number;
  readonly low?: number;
  readonly close: number;
}
export interface IndexSummaryStats {
  readonly open: number;
  readonly prevClose: number;
  readonly high: number;
  readonly low: number;
  readonly week52High: number;
  readonly week52Low: number;
}

export interface ChartGeometry {
  readonly width: number;
  readonly height: number;
  readonly coords: readonly { x: number; y: number; date: string; close: number }[];
  readonly linePath: string;
  readonly areaPath: string;
  readonly min: number;
  readonly max: number;
  readonly returnPct: number;
  readonly yTicks: readonly { value: number; y: number }[];
  readonly xTicks: readonly { key: string; label: string }[];
  readonly prevCloseY: number | null;
  readonly startDate: string;
  readonly endDate: string;
}

export function formatChartNum(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return UI_COPY.dataStatus.unavailable;
  }
  return value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function buildTickIndices(length: number, count: number): number[] {
  if (length <= 1) return [0];
  const ticks: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const idx = Math.round((i / (count - 1)) * (length - 1));
    if (!ticks.includes(idx)) ticks.push(idx);
  }
  return ticks;
}

export function buildChartGeometry(
  points: readonly HistoryPoint[],
  summary: IndexSummaryStats | null,
): ChartGeometry | null {
  if (points.length < 2) return null;
  const width = 920;
  const height = 220;
  const padX = 6;
  const padY = 10;

  const closes = points.map((p) => p.close);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const rangeSpan = max - min || 1;

  const coords = points.map((p, idx) => ({
    x: padX + (idx / (points.length - 1)) * (width - padX * 2),
    y: height - padY - ((p.close - min) / rangeSpan) * (height - padY * 2),
    date: p.date,
    close: p.close,
  }));

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");
  const firstX = coords[0]?.x.toFixed(1) ?? "0";
  const lastX = coords[coords.length - 1]?.x.toFixed(1) ?? String(width);
  const areaPath = `${linePath} L${lastX},${height - padY} L${firstX},${height - padY} Z`;

  const first = closes[0] ?? 0;
  const last = closes[closes.length - 1] ?? 0;
  const returnPct = first > 0 ? ((last - first) / first) * 100 : 0;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
    value: max - frac * rangeSpan,
    y: padY + frac * (height - padY * 2),
  }));
  const xTicks = buildTickIndices(points.length, 5).map((idx) => ({
    key: `${idx}-${points[idx]?.date ?? ""}`,
    label: points[idx]?.date ?? "",
  }));

  const prevCloseY =
    summary && summary.prevClose >= min && summary.prevClose <= max
      ? height - padY - ((summary.prevClose - min) / rangeSpan) * (height - padY * 2)
      : null;

  return {
    width,
    height,
    coords,
    linePath,
    areaPath,
    min,
    max,
    returnPct,
    yTicks,
    xTicks,
    prevCloseY,
    startDate: points[0]?.date ?? "",
    endDate: points[points.length - 1]?.date ?? "",
  };
}
