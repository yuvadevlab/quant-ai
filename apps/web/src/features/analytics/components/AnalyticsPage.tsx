"use client";

/**
 * @file apps/web/src/features/analytics/components/AnalyticsPage.tsx
 * @description Live analytics & accuracy view backed by GET /api/v1/performance/summary.
 */

import { useCallback, useEffect, useState } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  QuantBadgeVariant,
  RealtimeEventType,
  type PerformanceSummaryResponse,
} from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantCard,
  QuantCardGrid,
  QuantEmptyState,
  QuantPageHeader,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { ANALYTICS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useRealtimeEvent } from "@/lib/use-realtime-events";

export function AnalyticsPage() {
  const copy = UI_COPY.analytics;
  const [summary, setSummary] = useState<PerformanceSummaryResponse | null>(null);

  const loadSummary = useCallback(() => {
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
      /\/+$/,
      "",
    );

    fetch(`${apiBase}${ApiRoute.PERFORMANCE_SUMMARY}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PerformanceSummaryResponse | null) => {
        if (data) setSummary(data);
      })
      .catch(() => {
        // Keep honest empty placeholders if API is unreachable
      });
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useRealtimeEvent(RealtimeEventType.PREDICTIONS_UPDATED, loadSummary);

  const opp = summary?.opportunityMetrics;
  const trade = summary?.tradeMetrics;
  const hasClosed = (trade?.closedTrades ?? 0) > 0;

  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={ANALYTICS_GUIDE} />}
      />

      <section>
        <h2 className="qa-section-title">{copy.opportunityHeading}</h2>
        <QuantCardGrid>
          <QuantCard
            label={copy.cards.totalPublished}
            value={opp ? String(opp.totalPublished) : copy.emptyValue}
          />
          <QuantCard
            label={copy.cards.triggered}
            value={opp ? String(opp.triggered) : copy.emptyValue}
          />
          <QuantCard
            label={copy.cards.missedEntryRate}
            value={
              opp?.missedEntryRate !== null && opp?.missedEntryRate !== undefined
                ? `${(opp.missedEntryRate * 100).toFixed(1)}%`
                : copy.emptyValue
            }
          />
        </QuantCardGrid>
      </section>

      <section>
        <h2 className="qa-section-title">{copy.tradeHeading}</h2>
        <QuantCardGrid>
          <QuantCard
            label={copy.cards.winRate}
            value={
              trade?.winRate !== null && trade?.winRate !== undefined
                ? `${(trade.winRate * 100).toFixed(1)}%`
                : copy.emptyValue
            }
          />
          <QuantCard
            label={copy.cards.closedTrades}
            value={trade ? String(trade.closedTrades) : copy.emptyValue}
          />
          <QuantCard
            label={copy.cards.avgR}
            value={
              trade?.avgR !== null && trade?.avgR !== undefined
                ? `${trade.avgR.toFixed(2)}R`
                : copy.emptyValue
            }
          />
          <QuantCard
            label={copy.cards.profitFactor}
            value={
              trade?.profitFactor !== null && trade?.profitFactor !== undefined
                ? trade.profitFactor.toFixed(2)
                : copy.emptyValue
            }
          />
          <QuantCard
            label={copy.cards.maxDrawdownR}
            value={
              trade?.maxDrawdownR !== null && trade?.maxDrawdownR !== undefined
                ? `${trade.maxDrawdownR.toFixed(2)}R`
                : copy.emptyValue
            }
          />
        </QuantCardGrid>
      </section>

      {!hasClosed ? (
        <QuantEmptyState
          title={copy.emptyTitle}
          description={copy.emptyDescription}
          action={
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {opp && opp.totalPublished > 0
                ? `${opp.totalPublished} Open`
                : UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
            </QuantBadge>
          }
        />
      ) : null}
    </>
  );
}
