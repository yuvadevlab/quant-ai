/**
 * @file apps/api/src/modules/market/market.repository.ts
 * @description Fetches delayed public benchmark index snapshots with honest unavailability fallback.
 */

import { Injectable } from "@nestjs/common";
import {
  CORE_INDICES,
  DEFAULT_HTTP_TIMEOUTS,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  type IndexSnapshot,
} from "@quant-ai/shared-types";
import { YahooDelayedAdapter } from "../market-data/yahoo-delayed.adapter";

const UNAVAILABLE_SOURCE_ID = "unavailable";

@Injectable()
export class MarketRepository {
  constructor(private readonly yahooDelayedAdapter: YahooDelayedAdapter) {}

  async fetchIndexHistory(
    symbol: string,
    days: number,
    range?: string,
    interval?: string,
  ) {
    const engineUrl = (
      process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE
    ).replace(/\/+$/, "");
    const safeSymbol = encodeURIComponent(symbol.toUpperCase());
    const safeDays = Math.max(10, Math.min(180, Math.round(days)));
    const rangeParam = range
      ? `&range=${encodeURIComponent(range.toUpperCase())}`
      : "";
    const intervalParam = interval
      ? `&interval=${encodeURIComponent(interval)}`
      : "";

    try {
      const res = await fetch(
        `${engineUrl}/market/index-history?symbol=${safeSymbol}&days=${safeDays}${rangeParam}${intervalParam}`,
        { signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.MARKET_DATA_MS) },
      );
      if (res.ok) {
        return res.json();
      }
    } catch {
      // Fall through to honest empty payload
    }

    return {
      symbol: symbol.toUpperCase(),
      range: (range ?? "3M").toUpperCase(),
      interval: interval ?? null,
      freshness: DataFreshness.UNAVAILABLE,
      points: [],
    };
  }

  async fetchIndexSnapshots(): Promise<{
    indices: readonly IndexSnapshot[];
    sourceAvailable: boolean;
  }> {
    try {
      const delayed = await this.yahooDelayedAdapter.fetchIndexSnapshots();
      if (delayed.length > 0) {
        return { indices: delayed, sourceAvailable: true };
      }
    } catch {
      // Fall through to explicit UNAVAILABLE below.
    }

    const now = new Date().toISOString();
    return {
      sourceAvailable: false,
      indices: CORE_INDICES.map((item) => ({
        symbol: item.symbol,
        name: item.name,
        last: null,
        change: null,
        changePct: null,
        previousClose: null,
        provenance: {
          providerId: UNAVAILABLE_SOURCE_ID,
          freshness: DataFreshness.UNAVAILABLE,
          sourceTs: null,
          providerTs: null,
          ingestedAt: now,
          ageMs: null,
        },
      })),
    };
  }
}
