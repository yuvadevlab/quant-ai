/**
 * @file apps/api/src/modules/market-data/yahoo-delayed.adapter.ts
 * @description Delayed personal-research index quote adapter backed by quant-engine yfinance endpoint.
 */

import { Injectable } from "@nestjs/common";
import {
  DEFAULT_HTTP_TIMEOUTS,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  type IndexSnapshot,
} from "@quant-ai/shared-types";

const DELAYED_PROVIDER_ID = "yahoo-delayed";
const DELAYED_ENDPOINT_PATH = "/market/delayed-indices";

interface DelayedEngineQuote {
  readonly symbol: string;
  readonly name: string;
  readonly last: number;
  readonly change: number;
  readonly changePct: number;
  readonly previousClose: number;
  readonly sourceTs: string;
  readonly ingestedAt: string;
}

@Injectable()
export class YahooDelayedAdapter {
  async fetchIndexSnapshots(): Promise<readonly IndexSnapshot[]> {
    const engineUrl = (process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE).replace(
      /\/+$/,
      "",
    );

    const res = await fetch(`${engineUrl}${DELAYED_ENDPOINT_PATH}`, {
      signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.MARKET_DATA_MS),
    });
    if (!res.ok) {
      return [];
    }

    const payload = (await res.json()) as {
      readonly indices?: readonly DelayedEngineQuote[];
    };
    const items = Array.isArray(payload.indices) ? payload.indices : [];
    const nowMs = Date.now();

    return items.map((item) => {
      const sourceMs = Date.parse(item.sourceTs);
      return {
        symbol: item.symbol,
        name: item.name,
        last: item.last,
        change: item.change,
        changePct: item.changePct,
        previousClose: item.previousClose,
        provenance: {
          providerId: DELAYED_PROVIDER_ID,
          freshness: DataFreshness.DELAYED,
          sourceTs: item.sourceTs,
          providerTs: item.sourceTs,
          ingestedAt: item.ingestedAt,
          ageMs: Number.isFinite(sourceMs) ? Math.max(0, nowMs - sourceMs) : null,
        },
      };
    });
  }
}
