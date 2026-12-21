/**
 * @file apps/api/src/modules/strategy-lab/strategy-lab.repository.ts
 * @description HTTP client boundary for quant-engine backtesting endpoints.
 */

import { BadGatewayException, Injectable } from "@nestjs/common";
import {
  DEFAULT_HTTP_TIMEOUTS,
  DEFAULT_SERVICE_URLS,
  HttpHeaderKey,
  QuantEngineRoute,
} from "@quant-ai/shared-types";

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
    side: "LONG" | "SHORT";
    stop_loss: number;
    target: number;
    max_hold_bars: number;
  }[];
  readonly mode: "INTRADAY" | "DELIVERY";
  readonly notional_inr: number;
}

@Injectable()
export class StrategyLabRepository {
  async runBacktest(payload: EngineBacktestPayload): Promise<unknown> {
    const engineUrl = (
      process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE
    ).replace(/\/+$/, "");

    let res: Response;
    try {
      res = await fetch(`${engineUrl}${QuantEngineRoute.BACKTEST}`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          [HttpHeaderKey.INTERNAL_ENGINE_KEY]:
            process.env.QUANT_ENGINE_INTERNAL_KEY ?? "",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.QUANT_ENGINE_MS),
      });
    } catch {
      throw new BadGatewayException("Quant compute engine is unreachable");
    }

    if (!res.ok) {
      throw new BadGatewayException(
        `Quant compute engine returned HTTP ${res.status}`,
      );
    }

    return res.json();
  }
}
