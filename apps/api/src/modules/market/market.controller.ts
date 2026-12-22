/**
 * @file apps/api/src/modules/market/market.controller.ts
 * @description HTTP controller serving market overview and session status endpoints.
 */

import { Controller, Get, Query } from "@nestjs/common";
import type { MarketOverviewResponse } from "@quant-ai/shared-types";
import { MarketService } from "./market.service";

@Controller("market")
export class MarketController {
  constructor(private readonly marketService: MarketService) {}

  @Get("overview")
  getOverview(): Promise<MarketOverviewResponse> {
    return this.marketService.getOverview();
  }

  @Get("status")
  getStatus() {
    return this.marketService.getStatus();
  }

  @Get("indices")
  listIndices() {
    return this.marketService.listIndices();
  }

  @Get("providers")
  getProviders() {
    return this.marketService.getProviders();
  }

  @Get("history")
  getHistory(
    @Query("symbol") symbol = "NIFTY",
    @Query("days") days = "60",
    @Query("range") range?: string,
    @Query("interval") interval?: string,
  ) {
    return this.marketService.getHistory(symbol, Number(days) || 60, range, interval);
  }
}
