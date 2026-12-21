/**
 * @file apps/api/src/modules/predictions/predictions.controller.ts
 * @description Immutable prediction ledger & separated performance summary endpoints.
 */

import { Controller, Get } from "@nestjs/common";
import type {
  PerformanceSummaryResponse,
  PredictionSummary,
} from "@quant-ai/shared-types";

/** Serves immutable published calls and honest performance metrics (never fabricated). */
@Controller()
export class PredictionsController {
  @Get("predictions")
  listPredictions(): readonly PredictionSummary[] {
    return [];
  }

  @Get("performance/summary")
  getPerformanceSummary(): PerformanceSummaryResponse {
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
