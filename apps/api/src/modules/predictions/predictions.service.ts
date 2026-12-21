/**
 * @file apps/api/src/modules/predictions/predictions.service.ts
 * @description Service layer for immutable prediction ledger and separated performance analytics.
 */

import { Injectable } from "@nestjs/common";
import { PredictionsRepository } from "./predictions.repository";

@Injectable()
export class PredictionsService {
  constructor(private readonly repository: PredictionsRepository) {}

  listPredictions() {
    return this.repository.findAll();
  }

  getPerformanceSummary() {
    return this.repository.computePerformanceSummary();
  }
}
