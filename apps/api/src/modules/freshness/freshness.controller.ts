/**
 * @file apps/api/src/modules/freshness/freshness.controller.ts
 * @description HTTP controller exposing market-data provider freshness endpoints.
 */

import { Controller, Get } from "@nestjs/common";
import { FreshnessService } from "./freshness.service.js";

@Controller("freshness")
export class FreshnessController {
  constructor(private readonly freshnessService: FreshnessService) {}

  @Get("providers")
  listProviders() {
    return this.freshnessService.listProviders();
  }
}
