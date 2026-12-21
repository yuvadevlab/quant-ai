/**
 * @file apps/api/src/modules/freshness/freshness.service.ts
 * @description Business logic for aggregating provider freshness and health states.
 */

import { Injectable } from "@nestjs/common";
import { DataFreshness } from "@quant-ai/shared-types";
import { FreshnessRepository } from "./freshness.repository.js";

@Injectable()
export class FreshnessService {
  constructor(private readonly repository: FreshnessRepository) {}

  listProviders() {
    const checkedAt = new Date().toISOString();
    return this.repository.findAllProviderConfigs().map((record) => ({
      providerId: record.providerId,
      configured: record.configured,
      freshness: DataFreshness.UNAVAILABLE,
      checkedAt,
    }));
  }
}
