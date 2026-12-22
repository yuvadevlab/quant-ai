/**
 * @file apps/api/src/modules/market/market.service.ts
 * @description Market session resolution and overview response assembly for crawl-based intelligence.
 */

import { Injectable } from "@nestjs/common";
import {
  DataFreshness,
  MARKET_SESSION_CONFIG,
  MarketSession,
  type MarketOverviewResponse,
} from "@quant-ai/shared-types";
import { MarketRepository } from "./market.repository";

@Injectable()
export class MarketService {
  constructor(private readonly repository: MarketRepository) {}

  async getOverview(): Promise<MarketOverviewResponse> {
    const { indices, sourceAvailable } = await this.repository.fetchIndexSnapshots();

    return {
      session: this.resolveSession(),
      indices,
      note: sourceAvailable
        ? "Delayed public benchmark data shown with explicit freshness provenance."
        : "Public market index source is temporarily unavailable. No synthetic values are substituted.",
    };
  }

  getStatus() {
    return {
      session: this.resolveSession(),
      freshness: DataFreshness.DELAYED,
      checkedAt: new Date().toISOString(),
    };
  }

  listIndices() {
    return this.repository.listTrackedIndices();
  }

  getProviders() {
    return this.repository.getProviderHealth();
  }

  getHistory(symbol: string, days: number, range?: string, interval?: string) {
    return this.repository.fetchIndexHistory(symbol, days, range, interval);
  }

  private resolveSession(): MarketSession {
    const ist = new Date(
      new Date().toLocaleString("en-US", {
        timeZone: MARKET_SESSION_CONFIG.timezone,
      }),
    );
    const day = ist.getDay();
    if (day === 0 || day === 6) {
      return MarketSession.CLOSED;
    }
    const mins = ist.getHours() * 60 + ist.getMinutes();
    if (
      mins >= MARKET_SESSION_CONFIG.preOpenStartMin &&
      mins < MARKET_SESSION_CONFIG.marketOpenMin
    ) {
      return MarketSession.PRE_OPEN;
    }
    if (
      mins >= MARKET_SESSION_CONFIG.marketOpenMin &&
      mins <= MARKET_SESSION_CONFIG.marketCloseMin
    ) {
      return MarketSession.OPEN;
    }
    if (
      mins > MARKET_SESSION_CONFIG.marketCloseMin &&
      mins <= MARKET_SESSION_CONFIG.postCloseEndMin
    ) {
      return MarketSession.POST_CLOSE;
    }
    return MarketSession.CLOSED;
  }
}
