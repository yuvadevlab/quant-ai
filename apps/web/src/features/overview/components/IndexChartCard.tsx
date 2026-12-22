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
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  QuantBadgeVariant,
} from "@quant-ai/shared-types";
import { QuantBadge, QuantButton, QuantCard, QuantSelect, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import {
  buildChartGeometry,
  formatChartNum,
  type HistoryPoint,
  type IndexSummaryStats,
} from "./index-chart.geometry";
import { IndexChartSummaryGrid } from "./IndexChartSummaryGrid";
import { IndexChartSvg } from "./IndexChartSvg";

interface TrackedIndex {
  readonly symbol: string;
  readonly name: string;
}

const DEFAULT_CHART_INDICES: readonly TrackedIndex[] = CORE_INDICES.map((item) => ({
  symbol: item.symbol === "INDIAVIX" ? "VIX" : item.symbol,
  name: item.name,
}));

export function IndexChartCard() {
  const copy = UI_COPY.liveAnalysis;
  const [indices, setIndices] = useState<readonly TrackedIndex[]>(DEFAULT_CHART_INDICES);
  const [symbol, setSymbol] = useState("NIFTY");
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
      .then((rows: TrackedIndex[] | null) => {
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

  return (
    <section className="qa-stack">
      <div className="qa-account-head">
        <h2 className="qa-section-title">{copy.chartHeading}</h2>
        <div className="qa-row-actions">
          {indices.map((item) => (
            <QuantButton
              key={item.symbol}
              size="sm"
              variant={symbol === item.symbol ? "default" : "outline"}
              onClick={() => setSymbol(item.symbol)}
            >
              {item.name}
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
                  {copy.chartHighLabel} <strong>{formatChartNum(geometry.max)}</strong>
                </span>
                <span>
                  {copy.chartLowLabel} <strong>{formatChartNum(geometry.min)}</strong>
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
