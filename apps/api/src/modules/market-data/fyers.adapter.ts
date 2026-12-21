/**
 * @file apps/api/src/modules/market-data/fyers.adapter.ts
 * @description FYERS v3 market-quote adapter returning index snapshots with explicit provenance.
 */

import { Injectable } from "@nestjs/common";
import {
  CORE_INDICES,
  DEFAULT_HTTP_TIMEOUTS,
  FYERS_INDEX_SYMBOLS,
  MARKET_DATA_EXTRA_ENV,
  MARKET_DATA_PROVIDER_BASE_URLS,
  MARKET_DATA_PROVIDER_PATHS,
  MARKET_DATA_PROVIDER_TOKEN_ENV,
} from "@quant-ai/shared-types";
import {
  DataFreshness,
  MarketDataProviderId,
  type IndexSnapshot,
} from "@quant-ai/shared-types";
import { classifyFreshness } from "./freshness.util";
import type { MarketDataProviderAdapter } from "./market-data.types";

interface FyersQuoteItem {
  n?: string;
  v?: {
    lp?: number;
    ch?: number;
    chp?: number;
    prev_close_price?: number;
    tt?: number;
  };
}

@Injectable()
export class FyersAdapter implements MarketDataProviderAdapter {
  readonly providerId = MarketDataProviderId.FYERS;

  isConfigured(): boolean {
    return Boolean(
      process.env[MARKET_DATA_EXTRA_ENV.FYERS_APP_ID] &&
        process.env[MARKET_DATA_PROVIDER_TOKEN_ENV[this.providerId]],
    );
  }

  async fetchIndexSnapshots(
    symbols: readonly string[],
  ): Promise<readonly IndexSnapshot[]> {
    const appId = process.env[MARKET_DATA_EXTRA_ENV.FYERS_APP_ID];
    const token = process.env[MARKET_DATA_PROVIDER_TOKEN_ENV[this.providerId]];
    if (!appId || !token) {
      return [];
    }

    const mapped = symbols
      .map((symbol) => FYERS_INDEX_SYMBOLS[symbol])
      .filter((key): key is string => Boolean(key));
    if (mapped.length === 0) {
      return [];
    }

    const params = new URLSearchParams({ symbols: mapped.join(",") });
    const baseUrl = MARKET_DATA_PROVIDER_BASE_URLS[this.providerId];
    const path = MARKET_DATA_PROVIDER_PATHS[this.providerId];

    const response = await fetch(`${baseUrl}${path}?${params}`, {
      headers: {
        accept: "application/json",
        authorization: `${appId}:${token}`,
      },
      signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.MARKET_DATA_MS),
    });

    if (!response.ok) {
      throw new Error(`FYERS quote request failed with HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { d?: FyersQuoteItem[] };
    const bySymbol = new Map<string, FyersQuoteItem["v"]>();
    for (const item of payload.d ?? []) {
      if (item.n) {
        bySymbol.set(item.n, item.v);
      }
    }

    const ingestedAt = new Date().toISOString();
    return CORE_INDICES.filter((item) => symbols.includes(item.symbol)).map(
      (item) => {
        const fyersKey = FYERS_INDEX_SYMBOLS[item.symbol];
        const quote = fyersKey ? bySymbol.get(fyersKey) : undefined;
        const last = typeof quote?.lp === "number" ? quote.lp : null;
        const prev =
          typeof quote?.prev_close_price === "number"
            ? quote.prev_close_price
            : null;
        const change = typeof quote?.ch === "number" ? quote.ch : null;
        const changePct = typeof quote?.chp === "number" ? quote.chp : null;
        const providerTs =
          typeof quote?.tt === "number"
            ? new Date(quote.tt * 1000).toISOString()
            : null;
        const sourceTs = providerTs ?? (last !== null ? ingestedAt : null);
        const { freshness, ageMs } =
          last !== null
            ? classifyFreshness(sourceTs)
            : { freshness: DataFreshness.UNAVAILABLE, ageMs: null };

        return {
          symbol: item.symbol,
          name: item.name,
          last,
          change,
          changePct,
          previousClose: prev,
          provenance: {
            providerId: this.providerId,
            freshness,
            sourceTs,
            providerTs,
            ingestedAt,
            ageMs,
          },
        };
      },
    );
  }
}
