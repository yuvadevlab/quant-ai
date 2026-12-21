/**
 * @file apps/api/src/modules/market/market.repository.ts
 * @description Coordinates configured market-data provider adapters with honest fallback.
 */

import { Injectable } from "@nestjs/common";
import { CORE_INDICES } from "@quant-ai/config-defaults";
import { DataFreshness, type IndexSnapshot } from "@quant-ai/shared-types";
import { UpstoxAdapter } from "../market-data/upstox.adapter.js";

const UNCONFIGURED_PROVIDER_ID = "unconfigured";

@Injectable()
export class MarketRepository {
  constructor(private readonly upstoxAdapter: UpstoxAdapter) {}

  async fetchIndexSnapshots(): Promise<{
    indices: readonly IndexSnapshot[];
    providerConfigured: boolean;
  }> {
    const symbols = CORE_INDICES.map((item) => item.symbol);

    if (this.upstoxAdapter.isConfigured()) {
      try {
        const snapshots = await this.upstoxAdapter.fetchIndexSnapshots(symbols);
        if (snapshots.length > 0) {
          return { indices: snapshots, providerConfigured: true };
        }
      } catch {
        // Explicit UNAVAILABLE envelope returned below; never fabricate fallback prices.
      }
    }

    const now = new Date().toISOString();
    return {
      providerConfigured: this.upstoxAdapter.isConfigured(),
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
