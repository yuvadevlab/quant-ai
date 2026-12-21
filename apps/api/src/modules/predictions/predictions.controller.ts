/**
 * @file apps/api/src/modules/predictions/predictions.controller.ts
 * @description HTTP controller exposing immutable predictions ledger, scanner trigger, refresh, and performance metrics.
 */

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { updatePredictionLtpSchema } from "@quant-ai/validation";
import { PredictionsService } from "./predictions.service";

@Controller()
export class PredictionsController {
  constructor(private readonly predictionsService: PredictionsService) {}

  @Get("predictions")
  listPredictions() {
    return this.predictionsService.listPredictions();
  }

  @Get("predictions/:id")
  getPrediction(@Param("id") id: string) {
    return this.predictionsService.getPrediction(id);
  }

  @Patch("predictions/:id/ltp")
  updateExactLtp(@Param("id") id: string, @Body() body: unknown) {
    const parsed = updatePredictionLtpSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.predictionsService.updateExactLtp(id, parsed.data);
  }

  @Post("predictions/scan")
  @HttpCode(HttpStatus.OK)
  scanAndPublish() {
    return this.predictionsService.scanAndPublish();
  }

  @Post("predictions/refresh")
  @HttpCode(HttpStatus.OK)
  refreshActive() {
    return this.predictionsService.refreshActive();
  }

  @Get("performance/summary")
  getPerformanceSummary() {
    return this.predictionsService.getPerformanceSummary();
  }
}
