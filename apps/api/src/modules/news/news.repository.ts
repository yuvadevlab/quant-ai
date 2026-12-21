/**
 * @file apps/api/src/modules/news/news.repository.ts
 * @description Data-access boundary for persisted news intelligence items.
 */

import { Injectable } from "@nestjs/common";
import { DataFreshness } from "@quant-ai/shared-types";

@Injectable()
export class NewsRepository {
  findLatest() {
    return {
      freshness: DataFreshness.UNAVAILABLE,
      items: [],
      checkedAt: new Date().toISOString(),
    };
  }
}
