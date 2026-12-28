/**
 * @file apps/web/src/features/strategy-lab/components/StrategyLabResults.tsx
 * @description Strategy Lab backtest KPI metrics grid, trades ledger, and honest empty placeholder.
 */

import { ValueTone } from "@quant-ai/shared-types";
import {
  Heading,
  QuantCard,
  QuantCardGrid,
  QuantEmptyState,
  QuantTable,
  TableCell,
  TableRow,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export interface BacktestTrade {
  readonly entry_ts: string;
  readonly exit_ts: string;
  readonly side: string;
  readonly entry_price: number;
  readonly exit_price: number;
  readonly outcome: string;
  readonly net_r: number;
  readonly bars_held: number;
}

export interface BacktestResponse {
  readonly cost_schedule_version: string;
  readonly round_trip_cost_pct: number;
  readonly metrics: {
    readonly closed_trades: number;
    readonly win_rate: number | null;
    readonly avg_r: number | null;
    readonly profit_factor: number | null;
    readonly total_r: number;
    readonly max_drawdown_r: number;
  };
  readonly trades: readonly BacktestTrade[];
}

export interface StrategyLabResultsProps {
  readonly result: BacktestResponse | null;
}

export function StrategyLabResults({ result }: StrategyLabResultsProps) {
  const copy = UI_COPY.modules.strategyLab.runner;

  if (!result) {
    return (
      <div className="qa-stack">
        <Heading as="h2" className="qa-section-title">
          {copy.metricsHeading}
        </Heading>
        <QuantEmptyState
          title="No backtest run yet"
          description="Configure execution mode, notional value, and OHLCV bars on the left, then run the study to inspect metrics and trade-by-trade R outcomes."
        />
      </div>
    );
  }

  return (
    <div className="qa-stack">
      <Heading as="h2" className="qa-section-title">
        {copy.metricsHeading}
      </Heading>
      <QuantCardGrid>
        <QuantCard label={copy.metricCostVersion} value={result.cost_schedule_version} />
        <QuantCard label={copy.metricCostPct} value={`${result.round_trip_cost_pct.toFixed(4)}%`} />
        <QuantCard label={copy.metricClosed} value={String(result.metrics.closed_trades)} />
        <QuantCard
          label={copy.metricWinRate}
          value={
            result.metrics.win_rate !== null
              ? `${result.metrics.win_rate.toFixed(1)}%`
              : copy.emptyMetric
          }
        />
        <QuantCard
          label={copy.metricAvgR}
          value={result.metrics.avg_r !== null ? result.metrics.avg_r.toFixed(3) : copy.emptyMetric}
          valueTone={
            result.metrics.avg_r === null
              ? undefined
              : result.metrics.avg_r > 0
                ? ValueTone.POSITIVE
                : result.metrics.avg_r < 0
                  ? ValueTone.NEGATIVE
                  : ValueTone.NEUTRAL
          }
        />
        <QuantCard
          label={copy.metricTotalR}
          value={result.metrics.total_r.toFixed(3)}
          valueTone={
            result.metrics.total_r > 0
              ? ValueTone.POSITIVE
              : result.metrics.total_r < 0
                ? ValueTone.NEGATIVE
                : ValueTone.NEUTRAL
          }
        />
        <QuantCard
          label={copy.metricMaxDd}
          value={result.metrics.max_drawdown_r.toFixed(3)}
          valueTone={result.metrics.max_drawdown_r > 0 ? ValueTone.NEGATIVE : undefined}
        />
        <QuantCard
          label={copy.metricPf}
          value={
            result.metrics.profit_factor !== null
              ? result.metrics.profit_factor.toFixed(2)
              : copy.emptyMetric
          }
        />
      </QuantCardGrid>

      <Heading as="h2" className="qa-section-title">
        {copy.tradesHeading}
      </Heading>
      <QuantTable headers={copy.tableHeaders}>
        {result.trades.map((trade) => (
          <TableRow key={`${trade.entry_ts}-${trade.exit_ts}`}>
            <TableCell>{trade.entry_ts}</TableCell>
            <TableCell>{trade.exit_ts}</TableCell>
            <TableCell>{trade.side}</TableCell>
            <TableCell>{trade.entry_price.toFixed(2)}</TableCell>
            <TableCell>{trade.exit_price.toFixed(2)}</TableCell>
            <TableCell>{trade.outcome}</TableCell>
            <TableCell
              className={
                trade.net_r > 0
                  ? "qa-value-positive"
                  : trade.net_r < 0
                    ? "qa-value-negative"
                    : "qa-value-neutral"
              }
            >
              {trade.net_r.toFixed(3)}
            </TableCell>
            <TableCell>{trade.bars_held}</TableCell>
          </TableRow>
        ))}
      </QuantTable>
    </div>
  );
}
