"use client";

/**
 * @file apps/web/src/features/overview/components/LightweightCandleChart.tsx
 * @description TradingView lightweight-charts candlestick view fed strictly by real API OHLC bars.
 */

import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  createChart,
  type CandlestickData,
  type UTCTimestamp,
} from "lightweight-charts";
import { ThemeMode, useTheme } from "@/providers";
import type { HistoryPoint } from "./index-chart.geometry";

const MONTH_INDEX: Readonly<Record<string, number>> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

/**
 * Resolves any CSS color (including `oklch(...)` tokens) to a `#rrggbb` or `rgba(...)` string
 * because lightweight-charts' color parser rejects modern CSS color spaces.
 */
function resolveCanvasColor(cssVarName: string, fallback: string): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(cssVarName).trim();
  if (!raw) return fallback;
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const ctx = probe.getContext("2d");
  if (!ctx) return fallback;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = fallback;
  ctx.fillStyle = raw;
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 255] = ctx.getImageData(0, 0, 1, 1).data;
  if (a === 255) {
    return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
  }
  return `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
}

function parseBarTime(raw: string, fallbackIndex: number): UTCTimestamp {
  // Handle ISO date strings (e.g. "2026-12-22" or "2026-12-22T09:15:00Z")
  const isoMs = Date.parse(raw);
  if (Number.isFinite(isoMs) && /^\d{4}-\d{2}-\d{2}/.test(raw)) {
    return Math.floor(isoMs / 1000) as UTCTimestamp;
  }

  // Handle intraday label format returned by engine (e.g. "22 Dec 09:15")
  const match = /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{2}):(\d{2})$/.exec(raw.trim());
  if (match) {
    const day = Number(match[1]);
    const month = MONTH_INDEX[match[2] ?? ""] ?? 0;
    const hour = Number(match[3]);
    const minute = Number(match[4]);
    const year = new Date().getUTCFullYear();
    return Math.floor(Date.UTC(year, month, day, hour, minute) / 1000) as UTCTimestamp;
  }

  // Fallback keeps strict monotonic ascending order when provider format changes
  return (1_700_000_000 + fallbackIndex * 300) as UTCTimestamp;
}

function toCandles(points: readonly HistoryPoint[]): CandlestickData<UTCTimestamp>[] {
  const mapped: CandlestickData<UTCTimestamp>[] = [];
  let prevTime = 0;

  for (let i = 0; i < points.length; i += 1) {
    const pt = points[i];
    if (!pt || !Number.isFinite(pt.close)) continue;
    let time = parseBarTime(pt.date, i);
    if (time <= prevTime) {
      time = (prevTime + 60) as UTCTimestamp;
    }
    prevTime = time;
    mapped.push({
      time,
      open: Number.isFinite(pt.open) ? (pt.open as number) : pt.close,
      high: Number.isFinite(pt.high) ? (pt.high as number) : pt.close,
      low: Number.isFinite(pt.low) ? (pt.low as number) : pt.close,
      close: pt.close,
    });
  }
  return mapped;
}

export interface LightweightCandleChartProps {
  readonly points: readonly HistoryPoint[];
  readonly isIntraday: boolean;
}

export function LightweightCandleChart({ points, isIntraday }: LightweightCandleChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { mode } = useTheme();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isDark = mode === ThemeMode.DARK;
    const cardBg = resolveCanvasColor("--card", isDark ? "#0f172a" : "#ffffff");
    const textColor = resolveCanvasColor("--muted-foreground", isDark ? "#94a3b8" : "#64748b");
    const borderColor = resolveCanvasColor("--border", isDark ? "#1e293b" : "#e2e8f0");
    const upColor = resolveCanvasColor("--success", "#16a34a");
    const downColor = resolveCanvasColor("--destructive", "#dc2626");

    const chart = createChart(container, {
      width: container.clientWidth || 640,
      height: 360,
      layout: {
        background: { type: ColorType.Solid, color: cardBg },
        textColor,
      },
      grid: {
        vertLines: { color: borderColor },
        horzLines: { color: borderColor },
      },
      rightPriceScale: { borderColor },
      timeScale: {
        borderColor,
        timeVisible: isIntraday,
        secondsVisible: false,
      },
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor,
      downColor,
      borderVisible: false,
      wickUpColor: upColor,
      wickDownColor: downColor,
    });

    const candles = toCandles(points);
    if (candles.length > 0) {
      series.setData(candles);
      chart.timeScale().fitContent();
    }

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width && width > 0) {
        chart.applyOptions({ width });
      }
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [points, mode, isIntraday]);

  return <div ref={containerRef} className="qa-chart-candles" />;
}
