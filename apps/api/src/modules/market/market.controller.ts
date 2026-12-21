/**
 * @file apps/api/src/modules/market/market.controller.ts
 * @description Market Overview endpoint — never fabricates prices; returns explicit DataFreshness.
 */

import { Controller, Get } from "@nestjs/common";
import { CORE_INDICES } from "@quant-ai/config-defaults";
import {
  DataFreshness,
  MarketSession,
  type MarketOverviewResponse,
} from "@quant-ai/shared-types";

/** Serves honest market overview snapshots with explicit provider provenance. */
@Controller("market")
export class MarketController {
  @Get("overview")
  getOverview(): MarketOverviewResponse {
    const now = new Date().toISOString();
    return {
      session: this.resolveSession(),
      indices: CORE_INDICES.map((item) => ({
        symbol: item.symbol,
        name: item.name,
        last: null,
        change: null,
        changePct: null,
        previousClose: null,
        provenance: {
          providerId: "unconfigured",
          freshness: DataFreshness.UNAVAILABLE,
          sourceTs: null,
          providerTs: null,
          ingestedAt: now,
          ageMs: null,
        },
      })),
      note: "Connect a licensed market-data provider adapter (Upstox / FYERS / DhanHQ) in environment settings to populate live quotes.",
    };
  }

  @Get("status")
  getStatus() {
    return {
      session: this.resolveSession(),
      freshness: DataFreshness.UNAVAILABLE,
      checkedAt: new Date().toISOString(),
    };
  }

  private resolveSession(): MarketSession {
    const ist = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    );
    const day = ist.getDay();
    if (day === 0 || day === 6) {
      return MarketSession.CLOSED;
    }
    const mins = ist.getHours() * 60 + ist.getMinutes();
    if (mins >= 540 && mins < 555) return MarketSession.PRE_OPEN;
    if (mins >= 555 && mins <= 930) return MarketSession.OPEN;
    if (mins > 930 && mins <= 960) return MarketSession.POST_CLOSE;
    return MarketSession.CLOSED;
  }
}
