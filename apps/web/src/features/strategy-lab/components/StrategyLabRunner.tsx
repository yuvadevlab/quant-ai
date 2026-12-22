"use client";

/**
 * @file apps/web/src/features/strategy-lab/components/StrategyLabRunner.tsx
 * @description Interactive Strategy Lab backtest runner calling POST /api/v1/backtests.
 */

import { useState, type SyntheticEvent } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  TradeDirection,
  TradeExecutionMode,
  ValueTone,
} from "@quant-ai/shared-types";
import {
  QuantButton,
  QuantCard,
  QuantCardGrid,
  QuantField,
  QuantInput,
  QuantSelect,
  QuantTable,
  QuantTextarea,
  TableCell,
  TableRow,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useAuth } from "@/providers";

interface BacktestTrade {
  readonly entry_ts: string;
  readonly exit_ts: string;
  readonly side: string;
  readonly entry_price: number;
  readonly exit_price: number;
  readonly outcome: string;
  readonly net_r: number;
  readonly bars_held: number;
}

interface BacktestResponse {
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

const DEFAULT_PAYLOAD = JSON.stringify(
  {
    bars: [
      { ts: "2026-01-02T09:15:00Z", open: 100, high: 102, low: 99, close: 101 },
      { ts: "2026-01-02T09:20:00Z", open: 101, high: 105, low: 100, close: 104 },
      { ts: "2026-01-02T09:25:00Z", open: 104, high: 109, low: 103, close: 108 },
    ],
    signals: [{ signalIndex: 0, side: TradeDirection.LONG, stopLoss: 97, target: 108 }],
  },
  null,
  2,
);

const TRADE_MODES = {
  INTRADAY: TradeExecutionMode.INTRADAY,
  DELIVERY: TradeExecutionMode.DELIVERY,
} as const;

type TradeModeValue = (typeof TRADE_MODES)[keyof typeof TRADE_MODES];

export function StrategyLabRunner() {
  const copy = UI_COPY.modules.strategyLab.runner;
  const { token } = useAuth();
  const [mode, setMode] = useState<TradeModeValue>(TRADE_MODES.INTRADAY);
  const [notional, setNotional] = useState("100000");
  const [payloadText, setPayloadText] = useState(DEFAULT_PAYLOAD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BacktestResponse | null>(null);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    let parsed: { bars?: unknown; signals?: unknown };
    try {
      parsed = JSON.parse(payloadText) as {
        bars?: unknown;
        signals?: unknown;
      };
    } catch {
      setError(copy.errorInvalidJson);
      return;
    }

    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
      /\/+$/,
      "",
    );

    setLoading(true);
    try {
      const response = await fetch(`${apiBase}${ApiRoute.BACKTESTS}`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          ...parsed,
          mode,
          notionalInr: Number(notional) || 100_000,
        }),
      });
      if (!response.ok) {
        setResult(null);
        setError(`${copy.errorRequest} (HTTP ${response.status})`);
        return;
      }
      setResult((await response.json()) as BacktestResponse);
    } catch {
      setResult(null);
      setError(copy.errorRequest);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="qa-stack">
      <h2 className="qa-section-title">{copy.heading}</h2>
      <QuantCard>
        <form onSubmit={handleSubmit} className="qa-stack">
          <div className="qa-form-grid">
            <QuantField id="bt-mode" label={copy.modeLabel}>
              <QuantSelect
                id="bt-mode"
                value={mode}
                onValueChange={(value) => setMode(value as TradeModeValue)}
                options={[
                  { value: TRADE_MODES.INTRADAY, label: copy.modeIntraday },
                  { value: TRADE_MODES.DELIVERY, label: copy.modeDelivery },
                ]}
              />
            </QuantField>
            <QuantField id="bt-notional" label={copy.notionalLabel}>
              <QuantInput
                id="bt-notional"
                type="number"
                step="any"
                value={notional}
                onChange={(e) => setNotional(e.target.value)}
              />
            </QuantField>
          </div>

          <QuantField id="bt-payload" label={copy.payloadLabel}>
            <QuantTextarea
              id="bt-payload"
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
            />
          </QuantField>

          <div className="qa-form-actions">
            <QuantButton type="submit" disabled={loading}>
              {loading ? copy.loadingLabel : copy.submitLabel}
            </QuantButton>
            {error ? (
              <p className="qa-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        </form>
      </QuantCard>

      {result ? (
        <section className="qa-stack">
          <h2 className="qa-section-title">{copy.metricsHeading}</h2>
          <QuantCardGrid>
            <QuantCard label={copy.metricCostVersion} value={result.cost_schedule_version} />
            <QuantCard
              label={copy.metricCostPct}
              value={`${result.round_trip_cost_pct.toFixed(4)}%`}
            />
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
              value={
                result.metrics.avg_r !== null ? result.metrics.avg_r.toFixed(3) : copy.emptyMetric
              }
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

          <h2 className="qa-section-title">{copy.tradesHeading}</h2>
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
        </section>
      ) : null}
    </section>
  );
}
