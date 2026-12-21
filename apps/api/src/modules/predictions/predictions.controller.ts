/**
 * @file apps/api/src/modules/predictions/predictions.controller.ts
 * @description HTTP controller exposing immutable prediction history and performance metrics.
 */

import { Controller, Get } from "@nestjs/common";
import { PredictionsService } from "./predictions.service";

@Controller()
export class PredictionsController {
  constructor(private readonly predictionsService: PredictionsService) {}

  @Get("predictions")
  listPredictions() {
    return this.predictionsService.listPredictions();
  }

  @Get("performance/summary")
  getPerformanceSummary() {
    return this.predictionsService.getPerformanceSummary();
  }
}
