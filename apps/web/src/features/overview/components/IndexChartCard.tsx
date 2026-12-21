"use client";

/**
 * @file apps/web/src/features/overview/components/IndexChartCard.tsx
 * @description Theme-aware SVG area/line chart rendering real 60-session index closes from quant-engine.
 */

import { useEffect, useMemo, useState } from "react";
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
  Text,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

interface HistoryPoint {
  readonly date: string;
  readonly close: number;
}

const CHART_INDICES = [
  { symbol: "NIFTY", label: "NIFTY 50" },
  { symbol: "BANKNIFTY", label: "NIFTY BANK" },
  { symbol: "SENSEX", label: "BSE SENSEX" },
] as const;

export function IndexChartCard() {
  const copy = UI_COPY.liveAnalysis;
  const [symbol, setSymbol] = useState<string>("NIFTY");
  const [points, setPoints] = useState<readonly HistoryPoint[]>([]);
  const [freshness, setFreshness] = useState<DataFreshness>(
    DataFreshness.UNAVAILABLE,
  );

  useEffect(() => {
    let active = true;
    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API
    ).replace(/\/+$/, "");

    fetch(`${apiBase}${ApiRoute.MARKET_HISTORY}?symbol=${symbol}&days=60`)
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: { freshness?: DataFreshness; points?: HistoryPoint[] } | null,
        ) => {
          if (!active || !data) return;
          setPoints(Array.isArray(data.points) ? data.points : []);
          setFreshness(data.freshness ?? DataFreshness.UNAVAILABLE);
        },
      )
      .catch(() => {
        if (active) setPoints([]);
      });

    return () => {
      active = false;
    };
  }, [symbol]);

  const geometry = useMemo(() => {
    if (points.length < 2) return null;
    const width = 920;
    const height = 200;
    const padX = 8;
    const padY = 12;

    const closes = points.map((p) => p.close);
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    const range = max - min || 1;

    const coords = points.map((p, idx) => {
      const x = padX + (idx / (points.length - 1)) * (width - padX * 2);
      const y = height - padY - ((p.close - min) / range) * (height - padY * 2);
      return { x, y };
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

    return {
      width,
      height,
      linePath,
      areaPath,
      min,
      max,
      last,
      returnPct,
      startDate: points[0]?.date ?? "",
      endDate: points[points.length - 1]?.date ?? "",
    };
  }, [points]);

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
        {geometry ? (
          <>
            <div className="qa-chart-meta">
              <div className="qa-row-actions">
                <span>
                  {copy.chartHighLabel}{" "}
                  <strong>
                    {geometry.max.toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </span>
                <span>
                  {copy.chartLowLabel}{" "}
                  <strong>
                    {geometry.min.toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </span>
                <span>
                  {geometry.startDate} → {geometry.endDate}
                </span>
              </div>
              <QuantBadge variant={QuantBadgeVariant.ACCENT}>
                {geometry.returnPct >= 0 ? "+" : ""}
                {geometry.returnPct.toFixed(2)}% · {UI_COPY.freshness[freshness]}
              </QuantBadge>
            </div>

            <svg
              className="qa-chart-svg"
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              preserveAspectRatio="none"
              role="img"
              aria-label={`${symbol} closing price chart`}
            >
              <defs>
                <linearGradient id={`grad-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <path d={geometry.areaPath} fill={`url(#grad-${symbol})`} />
              <path
                d={geometry.linePath}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </>
        ) : (
          <Text variant="body-sm" color="muted">
            {copy.chartUnavailable}
          </Text>
        )}
      </QuantCard>
    </section>
  );
}
