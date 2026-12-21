/**
 * @file apps/api/src/modules/predictions/predictions.repository.ts
 * @description Data-access boundary for immutable published calls and performance rollups.
 */

import { Injectable } from "@nestjs/common";
import type {
  PerformanceSummaryResponse,
  PredictionSummary,
} from "@quant-ai/shared-types";

@Injectable()
export class PredictionsRepository {
  findAll(): readonly PredictionSummary[] {
    return [];
  }

  computePerformanceSummary(): PerformanceSummaryResponse {
    return {
      opportunityMetrics: {
        totalPublished: 0,
        triggered: 0,
        missedEntryRate: null,
      },
      tradeMetrics: {
        closedTrades: 0,
        winRate: null,
        avgR: null,
        profitFactor: null,
        maxDrawdownR: null,
      },
    };
  }
}
