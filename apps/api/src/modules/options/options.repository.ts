/**
 * @file apps/api/src/modules/options/options.repository.ts
 * @description HTTP client boundary for quant-engine options computation endpoints.
 */

import { BadGatewayException, Injectable } from "@nestjs/common";
import {
  DEFAULT_HTTP_TIMEOUTS,
  DEFAULT_SERVICE_URLS,
} from "@quant-ai/config-defaults";
import { HttpHeaderKey, QuantEngineRoute } from "@quant-ai/shared-types";

export interface EngineGreeksPayload {
  readonly forward: number;
  readonly strike: number;
  readonly time_to_expiry_years: number;
  readonly risk_free_rate: number;
  readonly sigma?: number;
  readonly market_price?: number;
  readonly side: string;
}

@Injectable()
export class OptionsRepository {
  async computeGreeks(payload: EngineGreeksPayload): Promise<unknown> {
    const engineUrl = (
      process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE
    ).replace(/\/+$/, "");

    let res: Response;
    try {
      res = await fetch(`${engineUrl}${QuantEngineRoute.OPTIONS_GREEKS}`, {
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
