/**
 * @file apps/api/src/modules/market/market.repository.ts
 * @description Benchmark index snapshots and DB-tracked index catalog via MarketDataEngine.
 */

import { Injectable } from "@nestjs/common";
import {
  CORE_INDICES,
  ChartRange,
  DEFAULT_HTTP_TIMEOUTS,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  InstrumentSegment,
  QuantEngineRoute,
  type IndexSnapshot,
} from "@quant-ai/shared-types";
import { PrismaService } from "../../common/prisma.service";
import { MarketDataEngine } from "../market-data/market-data.engine";

const UNAVAILABLE_SOURCE_ID = "unavailable";

@Injectable()
export class MarketRepository {
  constructor(
    private readonly marketDataEngine: MarketDataEngine,
    private readonly prisma: PrismaService,
  ) {}

  async listTrackedIndices(): Promise<
    readonly { readonly symbol: string; readonly name: string }[]
  > {
    try {
      const rows = await this.prisma.instrument.findMany({
        where: { segment: InstrumentSegment.INDEX, isActive: true },
        orderBy: { symbol: "asc" },
        select: { symbol: true, name: true },
      });
      if (rows.length > 0) return rows;
    } catch {
      // Fall back to canonical seed definitions if DB is temporarily unreachable.
    }
    return CORE_INDICES;
  }

  async fetchIndexHistory(symbol: string, days: number, range?: string, interval?: string) {
    const engineUrl = (process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE).replace(
      /\/+$/,
      "",
    );
    const safeSymbol = encodeURIComponent(symbol.toUpperCase());
    const safeDays = Math.max(10, Math.min(180, Math.round(days)));
    const rangeParam = range ? `&range=${encodeURIComponent(range.toUpperCase())}` : "";
    const intervalParam = interval ? `&interval=${encodeURIComponent(interval)}` : "";

    try {
      const res = await fetch(
        `${engineUrl}${QuantEngineRoute.MARKET_INDEX_HISTORY}?symbol=${safeSymbol}&days=${safeDays}${rangeParam}${intervalParam}`,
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
      range: (range ?? ChartRange.M3).toUpperCase(),
      interval: interval ?? null,
      freshness: DataFreshness.UNAVAILABLE,
      points: [],
    };
  }

  async fetchIndexSnapshots(): Promise<{
    indices: readonly IndexSnapshot[];
    sourceAvailable: boolean;
  }> {
    const result = await this.marketDataEngine.getIndexSnapshots();
    if (result.indices.length > 0) {
      return { indices: result.indices, sourceAvailable: result.sourceAvailable };
    }

    const tracked = await this.listTrackedIndices();
    const now = new Date().toISOString();
    return {
      sourceAvailable: false,
      indices: tracked.map((item) => ({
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

  getProviderHealth() {
    return this.marketDataEngine.getProviderHealth();
  }
}
