"use client";

/**
 * @file apps/web/src/features/overview/components/IndexChartCard.tsx
 * @description Google Finance-style index & VIX chart with axes, range/interval controls, and summary stats.
 */

import { useEffect, useMemo, useState } from "react";
import {
  ApiRoute,
  CORE_INDICES,
  ChartRange,
  ChartViewMode,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  QuantBadgeVariant,
  TRADINGVIEW_EXTERNAL_CHART,
} from "@quant-ai/shared-types";
import { QuantBadge, QuantButton, QuantCard, QuantSelect, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import {
  buildChartGeometry,
  formatChartNum,
  type HistoryPoint,
  type IndexSummaryStats,
} from "./index-chart.geometry";
import { IndexChartCardHeader, type TrackedIndexItem } from "./IndexChartCardHeader";
import { IndexChartSummaryGrid } from "./IndexChartSummaryGrid";
import { IndexChartSvg } from "./IndexChartSvg";
import { LightweightCandleChart } from "./LightweightCandleChart";

const DEFAULT_CHART_INDICES: readonly TrackedIndexItem[] = CORE_INDICES.map((item) => ({
  symbol: item.symbol === "INDIAVIX" ? "VIX" : item.symbol,
  name: item.name,
}));

export interface IndexChartCardProps {
  readonly defaultSymbol?: string;
  readonly lockSymbol?: boolean;
}

export function IndexChartCard({
  defaultSymbol = "NIFTY",
  lockSymbol = false,
}: IndexChartCardProps = {}) {
  const copy = UI_COPY.liveAnalysis;
  const [indices, setIndices] = useState<readonly TrackedIndexItem[]>(DEFAULT_CHART_INDICES);
  const [symbol, setSymbol] = useState(defaultSymbol);
  const [viewMode, setViewMode] = useState<ChartViewMode>(ChartViewMode.NATIVE);
  const [range, setRange] = useState<string>(ChartRange.D1);
  const [interval, setInterval] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState<readonly HistoryPoint[]>([]);
  const [summary, setSummary] = useState<IndexSummaryStats | null>(null);
  const [freshness, setFreshness] = useState<DataFreshness>(DataFreshness.UNAVAILABLE);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
      /\/+$/,
      "",
    );
    fetch(`${apiBase}${ApiRoute.MARKET_INDICES}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((rows: TrackedIndexItem[] | null) => {
        if (!active || !Array.isArray(rows) || rows.length === 0) return;
        setIndices(
          rows.map((item) => ({
            symbol: item.symbol === "INDIAVIX" ? "VIX" : item.symbol,
            name: item.name,
          })),
        );
      })
      .catch(() => {
        // Retain canonical default index buttons
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
      /\/+$/,
      "",
    );
    const params = new URLSearchParams({ symbol, range });
    if (interval) params.set("interval", interval);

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
          setHoverIndex(null);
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

  const geometry = useMemo(() => buildChartGeometry(points, summary), [points, summary]);
  const activeModeLabel = interval ? `${range} · ${interval}` : range;
  const gradientId = `grad-${symbol}-${range}-${interval ?? "auto"}`;
  const strokeColor = geometry && geometry.returnPct >= 0 ? "var(--success)" : "var(--destructive)";
  const tvSymbol =
    TRADINGVIEW_EXTERNAL_CHART.symbols[symbol] ?? TRADINGVIEW_EXTERNAL_CHART.symbols.NIFTY;
  const tradingViewUrl = `${TRADINGVIEW_EXTERNAL_CHART.baseUrl}?${new URLSearchParams({ symbol: tvSymbol ?? "NSE:NIFTY" }).toString()}`;

  const activeIndexName =
    indices.find((item) => item.symbol === symbol)?.name ??
    CORE_INDICES.find((item) => item.symbol === symbol)?.name ??
    symbol;
  const latestClose = points.length > 0 ? points[points.length - 1]?.close : null;

  return (
    <section className="qa-stack">
      <IndexChartCardHeader
        symbol={symbol}
        activeIndexName={activeIndexName}
        latestClose={latestClose}
        lockSymbol={lockSymbol}
        viewMode={viewMode}
        tradingViewUrl={tradingViewUrl}
        indices={indices}
        onViewModeChange={setViewMode}
        onSymbolChange={setSymbol}
      />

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
                  {copy.chartHighLabel} <Text as="strong">{formatChartNum(geometry.max)}</Text>
                </span>
                <span>
                  {copy.chartLowLabel} <Text as="strong">{formatChartNum(geometry.min)}</Text>
                </span>
                <span>
                  {geometry.startDate} → {geometry.endDate}
                </span>
              </div>
              <div className="qa-chart-controls-end">
                <div className="qa-chart-interval-select">
                  <QuantSelect
                    value={interval ?? "auto"}
                    onValueChange={(value) => setInterval(value === "auto" ? null : value)}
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

            {viewMode === ChartViewMode.CANDLES ? (
              <LightweightCandleChart
                points={points}
                isIntraday={range === ChartRange.D1 || range === ChartRange.D5 || Boolean(interval)}
              />
            ) : (
              <IndexChartSvg
                symbol={symbol}
                range={range}
                interval={interval}
                activeModeLabel={activeModeLabel}
                gradientId={gradientId}
                strokeColor={strokeColor}
                geometry={geometry}
                hoverIndex={hoverIndex}
                onHoverChange={setHoverIndex}
              />
            )}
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
        {summary ? <IndexChartSummaryGrid summary={summary} /> : null}
      </QuantCard>
    </section>
  );
}
