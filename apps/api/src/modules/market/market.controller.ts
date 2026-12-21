/**
 * @file apps/api/src/modules/market/market.controller.ts
 * @description HTTP controller serving market overview and session status endpoints.
 */

import { Controller, Get } from "@nestjs/common";
import type { MarketOverviewResponse } from "@quant-ai/shared-types";
import { MarketService } from "./market.service.js";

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
}
