"use client";

/**
 * @file apps/web/src/features/overview/components/OverviewPage.tsx
 * @description Live Analysis dashboard combining benchmark indices, chart, active option calls, and performance snapshot.
 */

import Link from "next/link";
import { Sparkles } from "lucide-react";
import {
  AppRoute,
  CORE_INDICES,
  DataFreshness,
  QuantBadgeVariant,
  VIX_REGIME_THRESHOLDS,
  ValueTone,
} from "@quant-ai/shared-types";
import {
  Heading,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantCardGrid,
  QuantInsightCard,
  QuantNotice,
  QuantPageHeader,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared";
import { LIVE_ANALYSIS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";
import { IndexChartCard } from "./IndexChartCard";
import { OverviewActiveCalls, OverviewAttentionStrip } from "./OverviewActiveCalls";
import { OverviewBreadthCard } from "./OverviewBreadthCard";
import { useOverviewData } from "./use-overview-data";

function formatNum(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return UI_COPY.dataStatus.unavailable;
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function OverviewPage() {
  const copy = UI_COPY.liveAnalysis;
  const live = useLiveStatus();
  const { calls, summary, loading, callsLoadError, loadError, reload } = useOverviewData();
  const unavailableValue = loading ? UI_COPY.liveStatus.loadingValue : copy.emptyValue;

  const statusBadge = live.loading
    ? UI_COPY.liveStatus.checking
    : !live.apiReachable
      ? UI_COPY.liveStatus.apiOffline
      : live.freshness === DataFreshness.UNAVAILABLE
        ? UI_COPY.liveStatus.providerNotConnected
        : UI_COPY.freshness[live.freshness];
  const statusVariant = live.loading
    ? QuantBadgeVariant.DEFAULT
    : !live.apiReachable
      ? QuantBadgeVariant.DANGER
      : live.freshness === DataFreshness.LIVE
        ? QuantBadgeVariant.ACCENT
        : QuantBadgeVariant.WARNING;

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

      {!callsLoadError ? <OverviewAttentionStrip calls={calls} /> : null}

      {loadError ? (
        <QuantNotice
          message={UI_COPY.liveStatus.requestFailed}
          role="alert"
          severity="error"
          trailing={
            <QuantButton variant="outline" onClick={() => void reload()}>
              {UI_COPY.liveStatus.retryConnection}
            </QuantButton>
          }
        />
      ) : null}

      <section>
        <div className="qa-account-head">
          <Heading as="h2" className="qa-section-title">
            {copy.indicesHeading}
          </Heading>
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
                : unavailableValue;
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

      {!callsLoadError ? <OverviewActiveCalls calls={calls} /> : null}

      <div className="qa-grid-2">
        <OverviewBreadthCard />
        <section className="qa-stack">
          <Heading as="h2" className="qa-section-title">
            {copy.freshnessLabel}
          </Heading>
          <QuantCard>
            <div className="qa-card-top">
              <span className="qa-card-label">Market quotes</span>
              <QuantBadge variant={statusVariant}>{statusBadge}</QuantBadge>
            </div>
            <div className="qa-card-top">
              <span className="qa-card-label">Volatility regime</span>
              <span className="qa-card-meta">{vixRegime ?? copy.insightMetaUnavailable}</span>
            </div>
            <div className="qa-card-top">
              <span className="qa-card-label">Open calls tracked</span>
              <span className="qa-card-meta">
                {summary ? String(summary.opportunityMetrics.totalPublished) : unavailableValue}
              </span>
            </div>
          </QuantCard>
        </section>
      </div>

      <section className="qa-stack">
        <div className="qa-account-head">
          <Heading as="h2" className="qa-section-title">
            {copy.performanceHeading}
          </Heading>
          <Link href={AppRoute.ANALYTICS} className="qa-link-subtle">
            {copy.viewAnalytics}
          </Link>
        </div>
        <QuantCardGrid>
          <QuantCard
            label={UI_COPY.analytics.cards.totalPublished}
            value={summary ? String(summary.opportunityMetrics.totalPublished) : unavailableValue}
          />
          <QuantCard
            label={UI_COPY.analytics.cards.triggered}
            value={summary ? String(summary.opportunityMetrics.triggered) : unavailableValue}
          />
          <QuantCard
            label={UI_COPY.analytics.cards.winRate}
            value={
              summary?.tradeMetrics.winRate !== null && summary?.tradeMetrics.winRate !== undefined
                ? `${(summary.tradeMetrics.winRate * 100).toFixed(1)}%`
                : unavailableValue
            }
          />
          <QuantCard
            label={UI_COPY.analytics.cards.avgR}
            value={
              summary?.tradeMetrics.avgR !== null && summary?.tradeMetrics.avgR !== undefined
                ? `${summary.tradeMetrics.avgR >= 0 ? "+" : ""}${summary.tradeMetrics.avgR.toFixed(2)}R`
                : unavailableValue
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
