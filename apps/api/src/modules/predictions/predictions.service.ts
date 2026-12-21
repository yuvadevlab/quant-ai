/**
 * @file apps/api/src/modules/predictions/predictions.service.ts
 * @description Service layer for immutable prediction ledger, market scan publishing, and performance analytics.
 */

import { Injectable } from "@nestjs/common";
import { RealtimeEventType } from "@quant-ai/shared-types";
import { RealtimeEventsService } from "../../common/realtime-events.service";
import { PredictionsRepository } from "./predictions.repository";

@Injectable()
export class PredictionsService {
  constructor(
    private readonly repository: PredictionsRepository,
    private readonly realtime: RealtimeEventsService,
  ) {}

  listPredictions() {
    return this.repository.findAll();
  }

  getPrediction(id: string) {
    return this.repository.findById(id);
  }

  async scanAndPublish() {
    const setups = await this.repository.fetchScannerSetups();
    const result = await this.repository.publishScanSetups(setups);
    this.realtime.emit(RealtimeEventType.PREDICTIONS_UPDATED, {
      action: "scan",
      ...result,
    });
    return {
      scanned: setups.length,
      ...result,
    };
  }

  async refreshActive() {
    const result = await this.repository.refreshActivePredictions();
    this.realtime.emit(RealtimeEventType.PREDICTIONS_UPDATED, {
      action: "refresh",
      ...result,
    });
    return result;
  }

  async updateExactLtp(
    id: string,
    input: { readonly ltp: number; readonly setAsEntry?: boolean },
  ) {
    const updated = await this.repository.updateExactLtp(id, input);
    this.realtime.emit(RealtimeEventType.PREDICTIONS_UPDATED, {
      action: "ltp-update",
      id,
    });
    return updated;
  }

  getPerformanceSummary() {
    return this.repository.computePerformanceSummary();
  }
}
