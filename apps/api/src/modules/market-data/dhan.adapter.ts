/**
 * @file apps/api/src/modules/market-data/dhan.adapter.ts
 * @description DhanHQ v2 marketfeed adapter returning index snapshots with explicit provenance.
 */

import { Injectable } from "@nestjs/common";
import {
  CORE_INDICES,
  DEFAULT_HTTP_TIMEOUTS,
  DHAN_INDEX_SECURITY_IDS,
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

const DHAN_INDEX_SEGMENT = "IDX_I";

interface DhanQuoteItem {
  last_price?: number;
  net_change?: number;
  ohlc?: { close?: number };
  last_trade_time?: string;
}

@Injectable()
export class DhanAdapter implements MarketDataProviderAdapter {
  readonly providerId = MarketDataProviderId.DHAN;

  isConfigured(): boolean {
    return Boolean(
      process.env[MARKET_DATA_EXTRA_ENV.DHAN_CLIENT_ID] &&
        process.env[MARKET_DATA_PROVIDER_TOKEN_ENV[this.providerId]],
    );
  }

  async fetchIndexSnapshots(
    symbols: readonly string[],
  ): Promise<readonly IndexSnapshot[]> {
    const clientId = process.env[MARKET_DATA_EXTRA_ENV.DHAN_CLIENT_ID];
    const token = process.env[MARKET_DATA_PROVIDER_TOKEN_ENV[this.providerId]];
    if (!clientId || !token) {
      return [];
    }

    const securityIds = symbols
      .map((symbol) => DHAN_INDEX_SECURITY_IDS[symbol])
      .filter((id): id is number => typeof id === "number");
    if (securityIds.length === 0) {
      return [];
    }

    const baseUrl = MARKET_DATA_PROVIDER_BASE_URLS[this.providerId];
    const path = MARKET_DATA_PROVIDER_PATHS[this.providerId];

    const response = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        "access-token": token,
        "client-id": clientId,
      },
      body: JSON.stringify({ [DHAN_INDEX_SEGMENT]: securityIds }),
      signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.MARKET_DATA_MS),
    });

    if (!response.ok) {
      throw new Error(`DhanHQ quote request failed with HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      data?: Record<string, Record<string, DhanQuoteItem>>;
    };
    const segmentData = payload.data?.[DHAN_INDEX_SEGMENT] ?? {};
    const ingestedAt = new Date().toISOString();

    return CORE_INDICES.filter((item) => symbols.includes(item.symbol)).map(
      (item) => {
        const secId = DHAN_INDEX_SECURITY_IDS[item.symbol];
        const quote = secId !== undefined ? segmentData[String(secId)] : undefined;
        const last = typeof quote?.last_price === "number" ? quote.last_price : null;
        const prev =
          typeof quote?.ohlc?.close === "number" ? quote.ohlc.close : null;
        const change =
          typeof quote?.net_change === "number"
            ? quote.net_change
            : last !== null && prev !== null
              ? Number((last - prev).toFixed(2))
              : null;
        const changePct =
          change !== null && prev !== null && prev > 0
            ? Number(((change / prev) * 100).toFixed(2))
            : null;
        const sourceTs = quote?.last_trade_time ?? (last !== null ? ingestedAt : null);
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
            providerTs: quote?.last_trade_time ?? null,
            ingestedAt,
            ageMs,
          },
        };
      },
    );
  }
}
