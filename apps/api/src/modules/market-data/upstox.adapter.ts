/**
 * @file apps/api/src/modules/market-data/upstox.adapter.ts
 * @description Upstox v2 market-quote adapter returning index snapshots with explicit provenance.
 */

import { Injectable } from "@nestjs/common";
import {
  CORE_INDICES,
  DEFAULT_HTTP_TIMEOUTS,
  MARKET_DATA_PROVIDER_BASE_URLS,
  MARKET_DATA_PROVIDER_PATHS,
  MARKET_DATA_PROVIDER_TOKEN_ENV,
  UPSTOX_INDEX_KEYS,
} from "@quant-ai/shared-types";
import {
  DataFreshness,
  MarketDataProviderId,
  type IndexSnapshot,
} from "@quant-ai/shared-types";
import { classifyFreshness } from "./freshness.util";
import type { MarketDataProviderAdapter } from "./market-data.types";

interface UpstoxQuoteEntry {
  last_price?: number;
  net_change?: number;
  ohlc?: { close?: number };
  last_trade_time?: string;
}

@Injectable()
export class UpstoxAdapter implements MarketDataProviderAdapter {
  readonly providerId = MarketDataProviderId.UPSTOX;

  isConfigured(): boolean {
    return Boolean(
      process.env[MARKET_DATA_PROVIDER_TOKEN_ENV[this.providerId]],
    );
  }

  async fetchIndexSnapshots(
    symbols: readonly string[],
  ): Promise<readonly IndexSnapshot[]> {
    const token = process.env[MARKET_DATA_PROVIDER_TOKEN_ENV[this.providerId]];
    if (!token) {
      return [];
    }

    const keys = symbols
      .map((symbol) => UPSTOX_INDEX_KEYS[symbol])
      .filter((key): key is string => Boolean(key));

    if (keys.length === 0) {
      return [];
    }

    const params = new URLSearchParams({ instrument_key: keys.join(",") });
    const baseUrl = MARKET_DATA_PROVIDER_BASE_URLS[this.providerId];
    const path = MARKET_DATA_PROVIDER_PATHS[this.providerId];
    const response = await fetch(`${baseUrl}${path}?${params}`, {
      headers: {
        accept: "application/json",
        authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.MARKET_DATA_MS),
    });

    if (!response.ok) {
      throw new Error(`Upstox quote request failed with HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      data?: Record<string, UpstoxQuoteEntry>;
    };
    const data = payload.data ?? {};
    const ingestedAt = new Date().toISOString();

    return CORE_INDICES.filter((item) => symbols.includes(item.symbol)).map(
      (item) => {
        const rawKey = UPSTOX_INDEX_KEYS[item.symbol];
        const entry = rawKey ? data[rawKey.replace("|", ":")] : undefined;
        const last = typeof entry?.last_price === "number" ? entry.last_price : null;
        const prev =
          typeof entry?.ohlc?.close === "number" ? entry.ohlc.close : null;
        const change =
          typeof entry?.net_change === "number"
            ? entry.net_change
            : last !== null && prev !== null
              ? Number((last - prev).toFixed(2))
              : null;
        const changePct =
          change !== null && prev !== null && prev > 0
            ? Number(((change / prev) * 100).toFixed(2))
            : null;
        const sourceTs = entry?.last_trade_time ?? (last !== null ? ingestedAt : null);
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
            providerTs: entry?.last_trade_time ?? null,
            ingestedAt,
            ageMs,
          },
        };
      },
    );
  }
}
