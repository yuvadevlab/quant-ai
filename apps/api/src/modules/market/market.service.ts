/**
 * @file apps/api/src/modules/market/market.service.ts
 * @description Market session resolution and overview response assembly.
 */

import { Injectable } from "@nestjs/common";
import {
  MARKET_DATA_PROVIDER_LABELS,
  MARKET_SESSION_CONFIG,
} from "@quant-ai/config-defaults";
import {
  DataFreshness,
  MarketDataProviderId,
  MarketSession,
  type MarketOverviewResponse,
} from "@quant-ai/shared-types";
import { MarketRepository } from "./market.repository.js";

@Injectable()
export class MarketService {
  constructor(private readonly repository: MarketRepository) {}

  async getOverview(): Promise<MarketOverviewResponse> {
    const { indices, providerConfigured } =
      await this.repository.fetchIndexSnapshots();
    const providerList = Object.values(MarketDataProviderId)
      .map((id) => MARKET_DATA_PROVIDER_LABELS[id])
      .join(" / ");

    return {
      session: this.resolveSession(),
      indices,
      note: providerConfigured
        ? "Quotes returned directly from the active market-data provider adapter."
        : `Connect a licensed market-data provider adapter (${providerList}) in environment settings to populate live quotes.`,
    };
  }

  getStatus() {
    return {
      session: this.resolveSession(),
      freshness: DataFreshness.UNAVAILABLE,
      checkedAt: new Date().toISOString(),
    };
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
