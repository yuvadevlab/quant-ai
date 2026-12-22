"use client";

/**
 * @file apps/web/src/features/analytics/components/AnalyticsPage.tsx
 * @description Live analytics & accuracy view backed by GET /api/v1/performance/summary.
 */

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ApiRoute,
  AppRoute,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  PredictionStatus,
  QuantBadgeVariant,
  RealtimeEventType,
  ValueTone,
  type PerformanceSummaryResponse,
} from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantCard,
  QuantCardGrid,
  QuantEmptyState,
  QuantPageHeader,
  QuantTable,
  TableCell,
  TableRow,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { formatHybridContract } from "@/features/predictions/format-action";
import {
  formatPredictionStatus,
  getPredictionStatusVariant,
} from "@/features/predictions/format-status";
import { ANALYTICS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useRealtimeEvent } from "@/lib/use-realtime-events";

interface OpenPredictionRow {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly status: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly moveFromEntryPct: number | null;
}

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function AnalyticsPage() {
  const copy = UI_COPY.analytics;
  const router = useRouter();
  const [summary, setSummary] = useState<PerformanceSummaryResponse | null>(null);
  const [openRows, setOpenRows] = useState<readonly OpenPredictionRow[]>([]);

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

    fetch(`${apiBase}${ApiRoute.PREDICTIONS}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: OpenPredictionRow[] | null) => {
        if (Array.isArray(data)) {
          setOpenRows(
            data.filter(
              (r) =>
                r.status === PredictionStatus.PUBLISHED || r.status === PredictionStatus.TRIGGERED,
            ),
          );
        }
      })
      .catch(() => {
        // Ignore transient fetch errors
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
                ? `${trade.avgR >= 0 ? "+" : ""}${trade.avgR.toFixed(2)}R`
                : copy.emptyValue
            }
            valueTone={
              trade?.avgR === null || trade?.avgR === undefined
                ? undefined
                : trade.avgR > 0
                  ? ValueTone.POSITIVE
                  : trade.avgR < 0
                    ? ValueTone.NEGATIVE
                    : ValueTone.NEUTRAL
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
            valueTone={
              trade?.maxDrawdownR !== null &&
              trade?.maxDrawdownR !== undefined &&
              trade.maxDrawdownR > 0
                ? ValueTone.NEGATIVE
                : undefined
            }
          />
        </QuantCardGrid>
      </section>

      {openRows.length > 0 ? (
        <section className="qa-stack">
          <h2 className="qa-section-title">{copy.openPositionsHeading}</h2>
          <QuantTable headers={copy.openPositionsHeaders}>
            {openRows.map((row) => {
              const contract = formatHybridContract(row.symbol, row.name);
              const moveText =
                row.moveFromEntryPct !== null
                  ? `${row.moveFromEntryPct >= 0 ? "+" : ""}${row.moveFromEntryPct.toFixed(2)}%`
                  : copy.emptyValue;
              const moveClass =
                row.moveFromEntryPct === null || row.moveFromEntryPct === 0
                  ? "qa-value-neutral"
                  : row.moveFromEntryPct > 0
                    ? "qa-value-positive"
                    : "qa-value-negative";
              return (
                <TableRow
                  key={row.id}
                  className="qa-table-row-clickable"
                  onClick={() => router.push(`${AppRoute.PREDICTIONS}/${row.id}`)}
                >
                  <TableCell>
                    <div className="qa-contract-cell">
                      <span className="qa-contract-primary">{contract.primary}</span>
                      {contract.subtext ? (
                        <span className="qa-contract-sub">{contract.subtext}</span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <QuantBadge variant={getPredictionStatusVariant(row.status)}>
                      {formatPredictionStatus(row.status)}
                    </QuantBadge>
                  </TableCell>
                  <TableCell>{formatPrice(row.suggestedEntry)}</TableCell>
                  <TableCell>{formatPrice(row.currentPrice)}</TableCell>
                  <TableCell className={moveClass}>{moveText}</TableCell>
                </TableRow>
              );
            })}
          </QuantTable>
        </section>
      ) : null}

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
