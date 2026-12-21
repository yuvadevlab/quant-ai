"use client";

/**
 * @file apps/web/src/features/overview/components/IndexChartCard.tsx
 * @description Google Finance-style index chart with hover crosshair tooltip, axes, range/interval controls, and summary stats.
 */

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  QuantBadgeVariant,
} from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantSelect,
  Text,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

interface HistoryPoint {
  readonly date: string;
  readonly close: number;
}

interface IndexSummaryStats {
  readonly open: number;
  readonly prevClose: number;
  readonly high: number;
  readonly low: number;
  readonly week52High: number;
  readonly week52Low: number;
}

const CHART_INDICES = [
  { symbol: "NIFTY", label: "NIFTY 50" },
  { symbol: "BANKNIFTY", label: "NIFTY BANK" },
  { symbol: "SENSEX", label: "BSE SENSEX" },
  { symbol: "VIX", label: "INDIA VIX" },
] as const;

function buildTickIndices(length: number, count: number): number[] {
  if (length <= 1) return [0];
  const ticks: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const idx = Math.round((i / (count - 1)) * (length - 1));
    if (!ticks.includes(idx)) ticks.push(idx);
  }
  return ticks;
}

function formatNum(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function IndexChartCard() {
  const copy = UI_COPY.liveAnalysis;
  const [symbol, setSymbol] = useState<string>("NIFTY");
  const [range, setRange] = useState<string>("3M");
  const [interval, setInterval] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [points, setPoints] = useState<readonly HistoryPoint[]>([]);
  const [summary, setSummary] = useState<IndexSummaryStats | null>(null);
  const [freshness, setFreshness] = useState<DataFreshness>(
    DataFreshness.UNAVAILABLE,
  );
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setHoverIndex(null);
    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API
    ).replace(/\/+$/, "");

    const params = new URLSearchParams({ symbol, range });
    if (interval) {
      params.set("interval", interval);
    }

    fetch(`${apiBase}${ApiRoute.MARKET_HISTORY}?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            freshness?: DataFreshness;
            points?: HistoryPoint[];
            summary?: IndexSummaryStats | null;
          } | null,
        ) => {
          if (!active) return;
          setPoints(data && Array.isArray(data.points) ? data.points : []);
          setSummary(data?.summary ?? null);
          setFreshness(data?.freshness ?? DataFreshness.UNAVAILABLE);
          setLoading(false);
        },
      )
      .catch(() => {
        if (!active) return;
        setPoints([]);
        setSummary(null);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [symbol, range, interval]);

  const geometry = useMemo(() => {
    if (points.length < 2) return null;
    const width = 920;
    const height = 220;
    const padX = 6;
    const padY = 10;

    const closes = points.map((p) => p.close);
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    const rangeSpan = max - min || 1;

    const coords = points.map((p, idx) => {
      const x = padX + (idx / (points.length - 1)) * (width - padX * 2);
      const y = height - padY - ((p.close - min) / rangeSpan) * (height - padY * 2);
      return { x, y, date: p.date, close: p.close };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(" ");
    const firstX = coords[0]?.x.toFixed(1) ?? "0";
    const lastX = coords[coords.length - 1]?.x.toFixed(1) ?? String(width);
    const areaPath = `${linePath} L${lastX},${height - padY} L${firstX},${height - padY} Z`;

    const first = closes[0] ?? 0;
    const last = closes[closes.length - 1] ?? 0;
    const returnPct = first > 0 ? ((last - first) / first) * 100 : 0;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
      const value = max - frac * rangeSpan;
      const y = padY + frac * (height - padY * 2);
      return { value, y };
    });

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
      first,
      last,
      returnPct,
      yTicks,
      xTicks,
      prevCloseY,
      startDate: points[0]?.date ?? "",
      endDate: points[points.length - 1]?.date ?? "",
    };
  }, [points, summary]);

  const activeModeLabel = interval ? `${range} · ${interval}` : range;
  const gradientId = `grad-${symbol}-${range}-${interval ?? "auto"}`;
  const strokeColor =
    geometry && geometry.returnPct >= 0 ? "#16a34a" : "#dc2626";
  const hovered =
    geometry && hoverIndex !== null ? geometry.coords[hoverIndex] ?? null : null;

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (!geometry || geometry.coords.length < 2) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (geometry.coords.length - 1));
    setHoverIndex(idx);
  }

  return (
    <section className="qa-stack">
      <div className="qa-account-head">
        <h2 className="qa-section-title">{copy.chartHeading}</h2>
        <div className="qa-row-actions">
          {CHART_INDICES.map((item) => (
            <QuantButton
              key={item.symbol}
              size="sm"
              variant={symbol === item.symbol ? "default" : "outline"}
              onClick={() => setSymbol(item.symbol)}
            >
              {item.label}
            </QuantButton>
          ))}
        </div>
      </div>

      <QuantCard>
        {loading && !geometry ? (
          <Text variant="body-sm" color="muted">
            {copy.chartLoading}
          </Text>
        ) : geometry ? (
          <>
            <div className="qa-chart-meta">
              <div className="qa-row-actions">
                <span>
                  {copy.chartHighLabel}{" "}
                  <strong>{formatNum(geometry.max)}</strong>
                </span>
                <span>
                  {copy.chartLowLabel}{" "}
                  <strong>{formatNum(geometry.min)}</strong>
                </span>
                <span>
                  {geometry.startDate} → {geometry.endDate}
                </span>
              </div>
              <div className="qa-chart-controls-end">
                <div className="qa-chart-interval-select">
                  <QuantSelect
                    value={interval ?? "auto"}
                    onValueChange={(value) =>
                      setInterval(value === "auto" ? null : value)
                    }
                    options={[
                      { value: "auto", label: copy.chartIntervalAuto },
                      ...copy.chartIntervals.map((item) => ({
                        value: item.key,
                        label: item.label,
                      })),
                    ]}
                  />
                </div>
                <QuantBadge variant={QuantBadgeVariant.ACCENT}>
                  {geometry.returnPct >= 0 ? "+" : ""}
                  {geometry.returnPct.toFixed(2)}% · {activeModeLabel} ·{" "}
                  {UI_COPY.freshness[freshness]}
                </QuantBadge>
              </div>
            </div>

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
                onMouseLeave={() => setHoverIndex(null)}
              >
                {hovered ? (
                  <div
                    className="qa-chart-tooltip"
                    style={{
                      left: `${Math.max(
                        10,
                        Math.min(90, (hovered.x / geometry.width) * 100),
                      )}%`,
                    }}
                  >
                    <div className="qa-chart-tooltip-price">
                      {formatNum(hovered.close)}
                    </div>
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
                    <linearGradient
                      id={gradientId}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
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
                  {range === "1D" && !interval && geometry.prevCloseY !== null ? (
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
                  <path
                    d={geometry.areaPath}
                    fill={`url(#${gradientId})`}
                  />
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
        ) : (
          <Text variant="body-sm" color="muted">
            {copy.chartUnavailable}
          </Text>
        )}

        <div className="qa-chart-ranges">
          {copy.chartRanges.map((item) => (
            <QuantButton
              key={item.key}
              size="sm"
              variant={range === item.key ? "default" : "outline"}
              onClick={() => setRange(item.key)}
            >
              {item.label}
            </QuantButton>
          ))}
        </div>

        {summary ? (
          <div className="qa-chart-stats-grid">
            <div className="qa-chart-stat">
              <span className="qa-chart-stat-label">{copy.chartStats.open}</span>
              <span className="qa-chart-stat-value">{formatNum(summary.open)}</span>
            </div>
            <div className="qa-chart-stat">
              <span className="qa-chart-stat-label">{copy.chartStats.prevClose}</span>
              <span className="qa-chart-stat-value">{formatNum(summary.prevClose)}</span>
            </div>
            <div className="qa-chart-stat">
              <span className="qa-chart-stat-label">{copy.chartStats.high}</span>
              <span className="qa-chart-stat-value">{formatNum(summary.high)}</span>
            </div>
            <div className="qa-chart-stat">
              <span className="qa-chart-stat-label">{copy.chartStats.low}</span>
              <span className="qa-chart-stat-value">{formatNum(summary.low)}</span>
            </div>
            <div className="qa-chart-stat">
              <span className="qa-chart-stat-label">{copy.chartStats.week52High}</span>
              <span className="qa-chart-stat-value">{formatNum(summary.week52High)}</span>
            </div>
            <div className="qa-chart-stat">
              <span className="qa-chart-stat-label">{copy.chartStats.week52Low}</span>
              <span className="qa-chart-stat-value">{formatNum(summary.week52Low)}</span>
            </div>
          </div>
        ) : null}
      </QuantCard>
    </section>
  );
}
