"use client";

/**
 * @file apps/web/src/features/strategy-lab/components/StrategyLabRunner.tsx
 * @description Interactive Strategy Lab backtest runner calling POST /api/v1/backtests in a 4/8 split layout.
 */

import { useState, type SyntheticEvent } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  TradeDirection,
  TradeExecutionMode,
} from "@quant-ai/shared-types";
import {
  Heading,
  QuantButton,
  QuantCard,
  QuantField,
  QuantInput,
  QuantSelect,
  QuantTextarea,
  Text,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useAuth } from "@/providers";
import { StrategyLabResults, type BacktestResponse } from "./StrategyLabResults";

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
    <section className="qa-split-4-8">
      <div className="qa-stack">
        <Heading as="h2" className="qa-section-title">
          {copy.heading}
        </Heading>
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
                <Text className="qa-error" role="alert">
                  {error}
                </Text>
              ) : null}
            </div>
          </form>
        </QuantCard>
      </div>

      <StrategyLabResults result={result} />
    </section>
  );
}
