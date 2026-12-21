/**
 * @file apps/api/src/modules/freshness/freshness.controller.ts
 * @description HTTP controller exposing intelligence source health and freshness status.
 */

import { Controller, Get } from "@nestjs/common";
import { FreshnessService } from "./freshness.service";

@Controller("freshness")
export class FreshnessController {
  constructor(private readonly freshnessService: FreshnessService) {}

  @Get("sources")
  listSources() {
    return this.freshnessService.listSources();
  }
}
