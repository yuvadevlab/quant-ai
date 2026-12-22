/**
 * @file apps/api/src/modules/strategy-lab/strategy-lab.repository.ts
 * @description HTTP client boundary for quant-engine backtesting endpoints.
 */

import { BadGatewayException, Injectable } from "@nestjs/common";
import {
  DEFAULT_HTTP_TIMEOUTS,
  DEFAULT_SERVICE_URLS,
  QuantEngineRoute,
  TradeExecutionMode,
  type TradeDirection,
} from "@quant-ai/shared-types";
import { buildQuantEngineHeaders } from "../../common/engine-auth.util";

export interface EngineBacktestPayload {
  readonly bars: readonly {
    ts: string;
    open: number;
    high: number;
    low: number;
    close: number;
  }[];
  readonly signals: readonly {
    signal_index: number;
    side: TradeDirection.LONG | TradeDirection.SHORT;
    stop_loss: number;
    target: number;
    max_hold_bars: number;
  }[];
  readonly mode: TradeExecutionMode;
  readonly notional_inr: number;
}

@Injectable()
export class StrategyLabRepository {
  async runBacktest(payload: EngineBacktestPayload, authorization?: string): Promise<unknown> {
    const engineUrl = (process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE).replace(
      /\/+$/,
      "",
    );

    let res: Response;
    try {
      res = await fetch(`${engineUrl}${QuantEngineRoute.BACKTEST}`, {
        method: "POST",
        headers: buildQuantEngineHeaders(authorization),
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.QUANT_ENGINE_MS),
      });
    } catch {
      throw new BadGatewayException("Quant compute engine is unreachable");
    }

    if (!res.ok) {
      throw new BadGatewayException(`Quant compute engine returned HTTP ${res.status}`);
    }

    return res.json();
  }
}
