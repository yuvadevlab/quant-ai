/**
 * @file apps/api/src/modules/market/market.repository.ts
 * @description Runs configured market-data provider adapters in priority order with honest fallback.
 */

import { Injectable } from "@nestjs/common";
import { CORE_INDICES } from "@quant-ai/shared-types";
import { DataFreshness, type IndexSnapshot } from "@quant-ai/shared-types";
import { DhanAdapter } from "../market-data/dhan.adapter";
import { FyersAdapter } from "../market-data/fyers.adapter";
import type { MarketDataProviderAdapter } from "../market-data/market-data.types";
import { UpstoxAdapter } from "../market-data/upstox.adapter";

const UNCONFIGURED_PROVIDER_ID = "unconfigured";

@Injectable()
export class MarketRepository {
  private readonly adapters: readonly MarketDataProviderAdapter[];

  constructor(
    upstoxAdapter: UpstoxAdapter,
    fyersAdapter: FyersAdapter,
    dhanAdapter: DhanAdapter,
  ) {
    this.adapters = [upstoxAdapter, fyersAdapter, dhanAdapter];
  }

  async fetchIndexSnapshots(): Promise<{
    indices: readonly IndexSnapshot[];
    providerConfigured: boolean;
  }> {
    const symbols = CORE_INDICES.map((item) => item.symbol);
    const configuredAdapters = this.adapters.filter((a) => a.isConfigured());

    for (const adapter of configuredAdapters) {
      try {
        const snapshots = await adapter.fetchIndexSnapshots(symbols);
        if (snapshots.length > 0) {
          return { indices: snapshots, providerConfigured: true };
        }
      } catch {
        // Try next configured provider; if all fail, return explicit UNAVAILABLE below.
      }
    }

    const now = new Date().toISOString();
    return {
      providerConfigured: configuredAdapters.length > 0,
      indices: CORE_INDICES.map((item) => ({
        symbol: item.symbol,
        name: item.name,
        last: null,
        change: null,
        changePct: null,
        previousClose: null,
        provenance: {
          providerId: UNCONFIGURED_PROVIDER_ID,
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
