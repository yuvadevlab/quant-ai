"use client";

/**
 * @file apps/web/src/features/market-intelligence/components/MarketIntelligencePage.tsx
 * @description Market intelligence workspace displaying index pulse, breadth, sector leadership, and VIX regime.
 */

import { Sparkles } from "lucide-react";
import {
  CORE_INDICES,
  DataFreshness,
  VIX_REGIME_THRESHOLDS,
  ValueTone,
} from "@quant-ai/shared-types";
import { QuantCard, QuantCardGrid, QuantInsightCard, QuantPageHeader } from "@quant-ai/ui";
import { IndexChartCard } from "@/features/overview/components/IndexChartCard";
import { OverviewBreadthCard } from "@/features/overview/components/OverviewBreadthCard";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";

export function MarketIntelligencePage() {
  const live = useLiveStatus();
  const copy = UI_COPY.liveAnalysis;
  const vix = live.indices.find((i) => i.symbol === "INDIAVIX")?.lastPrice ?? null;
  const regime =
    vix === null
      ? copy.insightMetaUnavailable
      : vix < VIX_REGIME_THRESHOLDS.calmMax
        ? copy.vixCalm
        : vix <= VIX_REGIME_THRESHOLDS.normalMax
          ? copy.vixNormal
          : copy.vixElevated;
  const isFeedLive = live.apiReachable && live.freshness !== DataFreshness.UNAVAILABLE;

  return (
    <>
      <QuantPageHeader
        eyebrow="Market pulse"
        title="Market intelligence"
        subtitle="Read breadth, sector leadership, volatility, and the context behind today's move."
      />

      <QuantCardGrid>
        {CORE_INDICES.map((index) => {
          const quote = live.indices.find((item) => item.symbol === index.symbol);
          const pct = quote?.changePct ?? null;
          return (
            <QuantCard
              key={index.symbol}
              label={index.name}
              value={
                quote?.lastPrice !== null && quote?.lastPrice !== undefined
                  ? quote.lastPrice.toLocaleString("en-IN", { maximumFractionDigits: 2 })
                  : copy.emptyValue
              }
              meta={pct !== null ? `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%` : undefined}
              metaTone={
                pct === null
                  ? undefined
                  : pct > 0
                    ? ValueTone.POSITIVE
                    : pct < 0
                      ? ValueTone.NEGATIVE
                      : ValueTone.NEUTRAL
              }
            />
          );
        })}
      </QuantCardGrid>

      <div className="qa-grid-2">
        <OverviewBreadthCard />
        <QuantInsightCard
          kicker="Volatility & Regime"
          kickerIcon={<Sparkles aria-hidden="true" />}
          title={isFeedLive ? copy.insightTitleLive : copy.insightTitleOffline}
          body={isFeedLive ? copy.insightBodyLive : copy.insightBodyOffline}
          meta={[
            { label: "Volatility regime", value: regime },
            { label: "India VIX", value: vix !== null ? vix.toFixed(2) : copy.emptyValue },
          ]}
        />
      </div>

      <IndexChartCard />
    </>
  );
}
