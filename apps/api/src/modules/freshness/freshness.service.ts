/**
 * @file apps/api/src/modules/freshness/freshness.service.ts
 * @description Aggregates crawlable intelligence source freshness and health states.
 */

import { Injectable } from "@nestjs/common";
import { FreshnessRepository } from "./freshness.repository";

@Injectable()
export class FreshnessService {
  constructor(private readonly repository: FreshnessRepository) {}

  listSources() {
    const checkedAt = new Date().toISOString();
    return this.repository.findAllSourceHealth().map((record) => ({
      ...record,
      checkedAt,
    }));
  }
}
