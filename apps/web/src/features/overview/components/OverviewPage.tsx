"use client";

/**
 * @file apps/web/src/features/overview/components/OverviewPage.tsx
 * @description Live Analysis dashboard combining benchmark indices, 60-session chart, active option calls, and performance snapshot.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ApiRoute,
  AppRoute,
  CORE_INDICES,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  QuantBadgeVariant,
  RealtimeEventType,
  type PerformanceSummaryResponse,
} from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantCardGrid,
  QuantNotice,
  QuantPageHeader,
  Text,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { LIVE_ANALYSIS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveStatus } from "@/lib/use-live-status";
import { useRealtimeEvent } from "@/lib/use-realtime-events";
import { formatOptionAction } from "@/features/predictions/format-action";
import { IndexChartCard } from "./IndexChartCard";

interface ActivePredictionCard {
  readonly id: string;
  readonly symbol: string;
  readonly direction: string;
  readonly status: string;
  readonly suggestedEntry: number;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly moveFromEntryPct: number | null;
}

function getApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API
  ).replace(/\/+$/, "");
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
  const [scanning, setScanning] = useState(false);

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
    void loadDashboardData();
  }, [loadDashboardData]);

  useRealtimeEvent(RealtimeEventType.PREDICTIONS_UPDATED, loadDashboardData);

  const handleScan = async () => {
    setScanning(true);
    try {
      await fetch(`${getApiBase()}${ApiRoute.PREDICTIONS_SCAN}`, {
        method: "POST",
      });
      await loadDashboardData();
    } finally {
      setScanning(false);
    }
  };

  const handleRefreshPrices = async () => {
    await fetch(`${getApiBase()}${ApiRoute.PREDICTIONS_REFRESH}`, {
      method: "POST",
    });
    await loadDashboardData();
  };

  const statusBadge = !live.apiReachable
    ? UI_COPY.liveStatus.apiOffline
    : live.freshness === DataFreshness.UNAVAILABLE
      ? UI_COPY.liveStatus.providerNotConnected
      : UI_COPY.freshness[live.freshness];

  const showNotice =
    live.loading ||
    !live.apiReachable ||
    live.freshness === DataFreshness.UNAVAILABLE;

  const vixValue = live.indices.find((i) => i.symbol === "INDIAVIX")?.lastPrice;
  const vixRegime =
    vixValue === null || vixValue === undefined
      ? null
      : vixValue < 14
        ? copy.vixCalm
        : vixValue <= 20
          ? copy.vixNormal
          : copy.vixElevated;

  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={LIVE_ANALYSIS_GUIDE} />}
      />

      {showNotice ? (
        <QuantNotice
          message={copy.providerNotice}
          trailing={
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {statusBadge}
            </QuantBadge>
          }
        />
      ) : null}

      <section>
        <div className="qa-account-head">
          <h2 className="qa-section-title">{copy.indicesHeading}</h2>
          {vixRegime ? (
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {vixRegime}
            </QuantBadge>
          ) : null}
        </div>
        <QuantCardGrid>
          {CORE_INDICES.map((index) => {
            const liveIndex = live.indices.find(
              (item) => item.symbol === index.symbol,
            );
            const value =
              liveIndex?.lastPrice !== null &&
              liveIndex?.lastPrice !== undefined
                ? formatNum(liveIndex.lastPrice)
                : copy.emptyValue;
            const meta =
              liveIndex?.changePct !== null &&
              liveIndex?.changePct !== undefined
                ? `${liveIndex.changePct >= 0 ? "+" : ""}${liveIndex.changePct.toFixed(2)}%`
                : statusBadge;
            return (
              <QuantCard
                key={index.symbol}
                label={index.name}
                value={value}
                meta={meta}
              />
            );
          })}
        </QuantCardGrid>
      </section>

      <IndexChartCard />

      <section className="qa-stack">
        <div className="qa-account-head">
          <h2 className="qa-section-title">{copy.activeCallsHeading}</h2>
          <Link href={AppRoute.PREDICTIONS} className="qa-link-subtle">
            {copy.viewAllCalls}
          </Link>
        </div>
        {calls.length > 0 ? (
          <div className="qa-grid-3">
            {calls.map((call) => (
              <Link
                key={call.id}
                href={`${AppRoute.PREDICTIONS}/${call.id}`}
                className="qa-news-link"
              >
                <QuantCard
                  label={call.symbol}
                  value={formatNum(call.suggestedEntry)}
                  meta={`${copy.entryPrefix} · ${copy.stopPrefix} ${formatNum(call.stopLoss)} · ${copy.targetPrefix} ${formatNum(call.targets[0] ?? null)}`}
                >
                  <div className="qa-row-actions">
                    <QuantBadge variant={QuantBadgeVariant.ACCENT}>
                      {formatOptionAction(call.symbol, call.direction)}
                    </QuantBadge>
                    <QuantBadge>{call.status}</QuantBadge>
                    <Text variant="body-sm" color="muted">
                      {call.moveFromEntryPct !== null
                        ? `${call.moveFromEntryPct >= 0 ? "+" : ""}${call.moveFromEntryPct.toFixed(2)}%`
                        : copy.emptyValue}
                    </Text>
                  </div>
                </QuantCard>
              </Link>
            ))}
          </div>
        ) : (
          <Text variant="body-sm" color="muted">
            {copy.noActiveCalls}
          </Text>
        )}
      </section>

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
            value={
              summary
                ? String(summary.opportunityMetrics.totalPublished)
                : copy.emptyValue
            }
          />
          <QuantCard
            label={UI_COPY.analytics.cards.triggered}
            value={
              summary
                ? String(summary.opportunityMetrics.triggered)
                : copy.emptyValue
            }
          />
          <QuantCard
            label={UI_COPY.analytics.cards.winRate}
            value={
              summary?.tradeMetrics.winRate !== null &&
              summary?.tradeMetrics.winRate !== undefined
                ? `${(summary.tradeMetrics.winRate * 100).toFixed(1)}%`
                : copy.emptyValue
            }
          />
          <QuantCard
            label={UI_COPY.analytics.cards.avgR}
            value={
              summary?.tradeMetrics.avgR !== null &&
              summary?.tradeMetrics.avgR !== undefined
                ? `${summary.tradeMetrics.avgR.toFixed(2)}R`
                : copy.emptyValue
            }
          />
        </QuantCardGrid>
      </section>

      <section className="qa-stack">
        <h2 className="qa-section-title">{copy.quickActionsHeading}</h2>
        <div className="qa-row-actions">
          <QuantButton onClick={handleScan} disabled={scanning}>
            {scanning ? copy.scanningButton : copy.scanButton}
          </QuantButton>
          <QuantButton variant="outline" onClick={handleRefreshPrices}>
            {copy.refreshButton}
          </QuantButton>
          <QuantButton variant="outline" asChild>
            <Link href={AppRoute.OPTIONS}>{copy.optionsLabLink}</Link>
          </QuantButton>
          <QuantButton variant="outline" asChild>
            <Link href={AppRoute.STRATEGY_LAB}>{copy.strategyLabLink}</Link>
          </QuantButton>
        </div>
      </section>
    </>
  );
}
