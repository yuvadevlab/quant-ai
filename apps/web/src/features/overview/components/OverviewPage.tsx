"use client";

/**
 * @file apps/web/src/features/overview/components/OverviewPage.tsx
 * @description Live Analysis dashboard combining benchmark indices, chart, active option calls, and performance snapshot.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import {
  ApiRoute,
  AppRoute,
  CORE_INDICES,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  QuantBadgeVariant,
  RealtimeEventType,
  VIX_REGIME_THRESHOLDS,
  ValueTone,
  type PerformanceSummaryResponse,
} from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantCard,
  QuantCardGrid,
  QuantInsightCard,
  QuantNotice,
  QuantPageHeader,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { LIVE_ANALYSIS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";
import { useRealtimeEvent } from "@/lib/use-realtime-events";
import { IndexChartCard } from "./IndexChartCard";
import {
  OverviewActiveCalls,
  OverviewAttentionStrip,
  type ActivePredictionCard,
} from "./OverviewActiveCalls";
import { OverviewBreadthCard } from "./OverviewBreadthCard";

function getApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(/\/+$/, "");
}

function formatNum(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function OverviewPage() {
  const copy = UI_COPY.liveAnalysis;
  const live = useLiveStatus();
  const [calls, setCalls] = useState<readonly ActivePredictionCard[]>([]);
  const [summary, setSummary] = useState<PerformanceSummaryResponse | null>(null);

  const loadDashboardData = useCallback(async () => {
    const apiBase = getApiBase();
    const [predsRes, perfRes] = await Promise.allSettled([
      fetch(`${apiBase}${ApiRoute.PREDICTIONS}`),
      fetch(`${apiBase}${ApiRoute.PERFORMANCE_SUMMARY}`),
    ]);
    if (predsRes.status === "fulfilled" && predsRes.value.ok) {
      const list = (await predsRes.value.json()) as ActivePredictionCard[];
      setCalls(list.slice(0, 3));
    }
    if (perfRes.status === "fulfilled" && perfRes.value.ok) {
      setSummary((await perfRes.value.json()) as PerformanceSummaryResponse);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadDashboardData();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadDashboardData]);

  useRealtimeEvent(RealtimeEventType.PREDICTIONS_UPDATED, loadDashboardData);

  const statusBadge = !live.apiReachable
    ? UI_COPY.liveStatus.apiOffline
    : live.freshness === DataFreshness.UNAVAILABLE
      ? UI_COPY.liveStatus.providerNotConnected
      : UI_COPY.freshness[live.freshness];

  const showNotice =
    live.loading || !live.apiReachable || live.freshness === DataFreshness.UNAVAILABLE;

  const vixValue = live.indices.find((i) => i.symbol === "INDIAVIX")?.lastPrice;
  const vixRegime =
    vixValue === null || vixValue === undefined
      ? null
      : vixValue < VIX_REGIME_THRESHOLDS.calmMax
        ? copy.vixCalm
        : vixValue <= VIX_REGIME_THRESHOLDS.normalMax
          ? copy.vixNormal
          : copy.vixElevated;

  const isFeedLive = live.apiReachable && live.freshness !== DataFreshness.UNAVAILABLE;

  return (
    <>
      <QuantPageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={LIVE_ANALYSIS_GUIDE} />}
      />

      <OverviewAttentionStrip calls={calls} />

      {showNotice ? (
        <QuantNotice
          message={copy.providerNotice}
          trailing={<QuantBadge variant={QuantBadgeVariant.ACCENT}>{statusBadge}</QuantBadge>}
        />
      ) : null}

      <section>
        <div className="qa-account-head">
          <h2 className="qa-section-title">{copy.indicesHeading}</h2>
          {vixRegime ? (
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>{vixRegime}</QuantBadge>
          ) : null}
        </div>
        <QuantCardGrid>
          {CORE_INDICES.map((index) => {
            const liveIndex = live.indices.find((item) => item.symbol === index.symbol);
            const value =
              liveIndex?.lastPrice !== null && liveIndex?.lastPrice !== undefined
                ? formatNum(liveIndex.lastPrice)
                : copy.emptyValue;
            const meta =
              liveIndex?.changePct !== null && liveIndex?.changePct !== undefined
                ? `${liveIndex.changePct >= 0 ? "+" : ""}${liveIndex.changePct.toFixed(2)}%`
                : statusBadge;
            const metaTone =
              liveIndex?.changePct === null || liveIndex?.changePct === undefined
                ? undefined
                : liveIndex.changePct > 0
                  ? ValueTone.POSITIVE
                  : liveIndex.changePct < 0
                    ? ValueTone.NEGATIVE
                    : ValueTone.NEUTRAL;
            return (
              <QuantCard
                key={index.symbol}
                label={index.name}
                value={value}
                meta={meta}
                metaTone={metaTone}
              />
            );
          })}
        </QuantCardGrid>
      </section>

      <div className="qa-panel-split">
        <IndexChartCard />
        <QuantInsightCard
          kicker={copy.insightKicker}
          kickerIcon={<Sparkles aria-hidden="true" />}
          title={isFeedLive ? copy.insightTitleLive : copy.insightTitleOffline}
          body={isFeedLive ? copy.insightBodyLive : copy.insightBodyOffline}
          meta={[
            {
              label: copy.insightMetaRegimeLabel,
              value: vixRegime ?? copy.insightMetaUnavailable,
            },
            {
              label: copy.insightMetaFreshnessLabel,
              value: statusBadge,
            },
          ]}
        />
      </div>

      <OverviewActiveCalls calls={calls} />

      <div className="qa-grid-2">
        <OverviewBreadthCard />
        <section className="qa-stack">
          <h2 className="qa-section-title">{copy.freshnessLabel}</h2>
          <QuantCard>
            <div className="qa-card-top">
              <span className="qa-card-label">Market quotes</span>
              <QuantBadge variant={QuantBadgeVariant.ACCENT}>{statusBadge}</QuantBadge>
            </div>
            <div className="qa-card-top">
              <span className="qa-card-label">Volatility regime</span>
              <span className="qa-card-meta">{vixRegime ?? copy.insightMetaUnavailable}</span>
            </div>
            <div className="qa-card-top">
              <span className="qa-card-label">Open calls tracked</span>
              <span className="qa-card-meta">
                {summary ? String(summary.opportunityMetrics.totalPublished) : copy.emptyValue}
              </span>
            </div>
          </QuantCard>
        </section>
      </div>

      <section className="qa-stack">
        <div className="qa-account-head">
          <h2 className="qa-section-title">{copy.performanceHeading}</h2>
          <Link href={AppRoute.ANALYTICS} className="qa-link-subtle">
            {copy.viewAnalytics}
          </Link>
        </div>
        <QuantCardGrid>
          <QuantCard
            label={UI_COPY.analytics.cards.totalPublished}
            value={summary ? String(summary.opportunityMetrics.totalPublished) : copy.emptyValue}
          />
          <QuantCard
            label={UI_COPY.analytics.cards.triggered}
            value={summary ? String(summary.opportunityMetrics.triggered) : copy.emptyValue}
          />
          <QuantCard
            label={UI_COPY.analytics.cards.winRate}
            value={
              summary?.tradeMetrics.winRate !== null && summary?.tradeMetrics.winRate !== undefined
                ? `${(summary.tradeMetrics.winRate * 100).toFixed(1)}%`
                : copy.emptyValue
            }
          />
          <QuantCard
            label={UI_COPY.analytics.cards.avgR}
            value={
              summary?.tradeMetrics.avgR !== null && summary?.tradeMetrics.avgR !== undefined
                ? `${summary.tradeMetrics.avgR >= 0 ? "+" : ""}${summary.tradeMetrics.avgR.toFixed(2)}R`
                : copy.emptyValue
            }
            valueTone={
              summary?.tradeMetrics.avgR === null || summary?.tradeMetrics.avgR === undefined
                ? undefined
                : summary.tradeMetrics.avgR > 0
                  ? ValueTone.POSITIVE
                  : summary.tradeMetrics.avgR < 0
                    ? ValueTone.NEGATIVE
                    : ValueTone.NEUTRAL
            }
          />
        </QuantCardGrid>
      </section>
    </>
  );
}
