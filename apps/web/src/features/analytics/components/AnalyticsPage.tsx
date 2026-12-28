"use client";

/**
 * @file apps/web/src/features/analytics/components/AnalyticsPage.tsx
 * @description Live analytics & accuracy view backed by GET /api/v1/performance/summary.
 */

import { useRouter } from "next/navigation";
import { AppRoute, DataFreshness, QuantBadgeVariant, ValueTone } from "@quant-ai/shared-types";
import {
  Heading,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantCardGrid,
  QuantEmptyState,
  QuantNotice,
  QuantPageHeader,
  QuantTable,
  TableCell,
  TableRow,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared";
import {
  formatHybridContract,
  formatPredictionStatus,
  getPredictionStatusVariant,
} from "@/features/predictions";
import { ANALYTICS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useAnalyticsData } from "./use-analytics-data";

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return UI_COPY.dataStatus.unavailable;
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function AnalyticsPage() {
  const copy = UI_COPY.analytics;
  const router = useRouter();
  const { summary, openRows, loading, loadError, reload } = useAnalyticsData();

  const opp = summary?.opportunityMetrics;
  const trade = summary?.tradeMetrics;
  const hasClosed = (trade?.closedTrades ?? 0) > 0;
  const unavailableValue = loading ? UI_COPY.liveStatus.loadingValue : copy.emptyValue;

  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={ANALYTICS_GUIDE} />}
      />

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
        <Heading as="h2" className="qa-section-title">
          {copy.opportunityHeading}
        </Heading>
        <QuantCardGrid>
          <QuantCard
            label={copy.cards.totalPublished}
            value={opp ? String(opp.totalPublished) : unavailableValue}
          />
          <QuantCard
            label={copy.cards.triggered}
            value={opp ? String(opp.triggered) : unavailableValue}
          />
          <QuantCard
            label={copy.cards.missedEntryRate}
            value={
              opp?.missedEntryRate !== null && opp?.missedEntryRate !== undefined
                ? `${(opp.missedEntryRate * 100).toFixed(1)}%`
                : unavailableValue
            }
          />
        </QuantCardGrid>
      </section>

      <section>
        <Heading as="h2" className="qa-section-title">
          {copy.tradeHeading}
        </Heading>
        <QuantCardGrid>
          <QuantCard
            label={copy.cards.winRate}
            value={
              trade?.winRate !== null && trade?.winRate !== undefined
                ? `${(trade.winRate * 100).toFixed(1)}%`
                : unavailableValue
            }
          />
          <QuantCard
            label={copy.cards.closedTrades}
            value={trade ? String(trade.closedTrades) : unavailableValue}
          />
          <QuantCard
            label={copy.cards.avgR}
            value={
              trade?.avgR !== null && trade?.avgR !== undefined
                ? `${trade.avgR >= 0 ? "+" : ""}${trade.avgR.toFixed(2)}R`
                : unavailableValue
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
                : unavailableValue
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
          <Heading as="h2" className="qa-section-title">
            {copy.openPositionsHeading}
          </Heading>
          <QuantTable headers={copy.openPositionsHeaders}>
            {openRows.map((row) => {
              const contract = formatHybridContract(row.symbol, row.name);
              const moveText =
                row.moveFromEntryPct !== null
                  ? `${row.moveFromEntryPct >= 0 ? "+" : ""}${row.moveFromEntryPct.toFixed(2)}%`
                  : unavailableValue;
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

      {!loading && !loadError && !hasClosed ? (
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
