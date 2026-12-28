"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionContractChart.tsx
 * @description Option contract price chart (lightweight-charts) with step movements and Entry, Stop-Loss, and Target 1 price lines.
 */

import { useEffect, useRef } from "react";
import {
  AreaSeries,
  ColorType,
  LineStyle,
  LineType,
  createChart,
  type AreaData,
  type UTCTimestamp,
} from "lightweight-charts";
import { MARKET_SESSION_CONFIG, QuantBadgeVariant } from "@quant-ai/shared-types";
import { Heading, QuantBadge, QuantCard, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { ThemeMode, useTheme } from "@/providers";

export interface ContractPricePoint {
  readonly eventType: string;
  readonly eventAt: string;
  readonly price: number;
}

export interface PredictionContractChartProps {
  readonly title: string;
  readonly freshness: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly stopLoss: number;
  readonly target1: number | null;
  readonly publishedAt: string;
  readonly priceHistory: readonly ContractPricePoint[];
}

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

function formatIstTime(unixSeconds: number, withDate: boolean): string {
  const dt = new Date(unixSeconds * 1000);
  return dt.toLocaleString("en-IN", {
    timeZone: MARKET_SESSION_CONFIG.timezone,
    ...(withDate ? { day: "2-digit", month: "short" } : {}),
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function buildSeriesPoints(props: PredictionContractChartProps): AreaData<UTCTimestamp>[] {
  const raw: { time: number; value: number }[] = props.priceHistory
    .filter((pt) => Number.isFinite(pt.price))
    .map((pt) => ({
      time: Math.floor(Date.parse(pt.eventAt) / 1000),
      value: pt.price,
    }))
    .filter((pt) => Number.isFinite(pt.time));

  if (raw.length === 0) {
    const startSec = Math.floor(Date.parse(props.publishedAt) / 1000) || 1_700_000_000;
    raw.push({ time: startSec, value: props.suggestedEntry });
    if (props.currentPrice !== null && Number.isFinite(props.currentPrice)) {
      raw.push({ time: startSec + 60, value: props.currentPrice });
    }
  } else if (raw.length === 1 && raw[0]) {
    raw.push({
      time: raw[0].time + 60,
      value:
        props.currentPrice !== null && Number.isFinite(props.currentPrice)
          ? props.currentPrice
          : raw[0].value,
    });
  }

  raw.sort((a, b) => a.time - b.time);
  const out: AreaData<UTCTimestamp>[] = [];
  let prev = 0;
  for (const pt of raw) {
    const time = (pt.time <= prev ? prev + 1 : pt.time) as UTCTimestamp;
    prev = time;
    out.push({ time, value: pt.value });
  }
  return out;
}

export function PredictionContractChart(props: PredictionContractChartProps) {
  const copy = UI_COPY.predictions.detail;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { mode } = useTheme();
  const isPositive = props.currentPrice === null || props.currentPrice >= props.suggestedEntry;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isDark = mode === ThemeMode.DARK;
    const cardBg = resolveCanvasColor("--card", isDark ? "#0f172a" : "#ffffff");
    const textColor = resolveCanvasColor("--muted-foreground", isDark ? "#94a3b8" : "#64748b");
    const borderColor = resolveCanvasColor("--border", isDark ? "#1e293b" : "#e2e8f0");
    const accent = resolveCanvasColor(
      isPositive ? "--success" : "--destructive",
      isPositive ? "#16a34a" : "#dc2626",
    );
    const upColor = resolveCanvasColor("--success", "#16a34a");
    const downColor = resolveCanvasColor("--destructive", "#dc2626");
    const entryColor = resolveCanvasColor("--primary", "#2563eb");

    const chart = createChart(container, {
      width: container.clientWidth || 640,
      height: 280,
      layout: {
        background: { type: ColorType.Solid, color: cardBg },
        textColor,
      },
      grid: {
        vertLines: { color: borderColor },
        horzLines: { color: borderColor },
      },
      rightPriceScale: { borderColor },
      localization: {
        timeFormatter: (time: UTCTimestamp) => formatIstTime(Number(time), true),
      },
      timeScale: {
        borderColor,
        timeVisible: true,
        secondsVisible: false,
        tickMarkFormatter: (time: UTCTimestamp) => formatIstTime(Number(time), false),
      },
    });

    const series = chart.addSeries(AreaSeries, {
      lineColor: accent,
      topColor: `${accent}33`,
      bottomColor: `${accent}05`,
      lineWidth: 2,
      lineType: LineType.Curved,
    });

    series.setData(buildSeriesPoints(props));
    series.createPriceLine({
      price: props.suggestedEntry,
      color: entryColor,
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      axisLabelVisible: true,
      title: copy.contractChartEntryLine,
    });
    series.createPriceLine({
      price: props.stopLoss,
      color: downColor,
      lineWidth: 1,
      lineStyle: LineStyle.Dotted,
      axisLabelVisible: true,
      title: copy.contractChartStopLine,
    });
    if (props.target1 !== null && Number.isFinite(props.target1)) {
      series.createPriceLine({
        price: props.target1,
        color: upColor,
        lineWidth: 1,
        lineStyle: LineStyle.Dotted,
        axisLabelVisible: true,
        title: copy.contractChartTargetLine,
      });
    }
    chart.timeScale().fitContent();

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width && width > 0) chart.applyOptions({ width });
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [props, mode, isPositive, copy]);

  const latestPrice = props.currentPrice ?? props.suggestedEntry;

  return (
    <section className="qa-stack">
      <div className="qa-account-head">
        <div className="qa-row-actions">
          <Heading as="h2" className="qa-section-title">
            {props.title} · {copy.contractChartHeading}
          </Heading>
          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
            ₹{latestPrice.toLocaleString("en-IN", { maximumFractionDigits: 2 })} · {props.freshness}
          </QuantBadge>
        </div>
      </div>
      <QuantCard>
        {props.priceHistory.length > 0 || Number.isFinite(props.suggestedEntry) ? (
          <div ref={containerRef} className="qa-chart-contract" />
        ) : (
          <Text variant="body-sm" color="muted">
            {copy.contractChartEmpty}
          </Text>
        )}
      </QuantCard>
    </section>
  );
}
