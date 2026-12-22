/**
 * @file apps/api/src/common/scheduler.service.ts
 * @description Background scheduler for periodic news crawls and market-hours prediction tracking refreshes.
 */

import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { MARKET_SESSION_CONFIG } from "@quant-ai/shared-types";
import { PredictionsService } from "../modules/predictions/predictions.service";
import { SourcesService } from "../modules/sources/sources.service";

const NEWS_CRAWL_INTERVAL_MS = 30 * 60_000;
const PREDICTION_REFRESH_INTERVAL_MS = 5 * 60_000;

function isIstMarketOpen(): boolean {
  const ist = new Date(
    new Date().toLocaleString("en-US", {
      timeZone: MARKET_SESSION_CONFIG.timezone,
    }),
  );
  const day = ist.getDay();
  if (day === 0 || day === 6) return false;
  const mins = ist.getHours() * 60 + ist.getMinutes();
  return (
    mins >= MARKET_SESSION_CONFIG.marketOpenMin && mins <= MARKET_SESSION_CONFIG.marketCloseMin
  );
}

@Injectable()
export class SchedulerService implements OnModuleInit, OnModuleDestroy {
  private newsTimer: NodeJS.Timeout | null = null;
  private predictionTimer: NodeJS.Timeout | null = null;

  constructor(
    private readonly sourcesService: SourcesService,
    private readonly predictionsService: PredictionsService,
  ) {}

  onModuleInit(): void {
    this.newsTimer = setInterval(() => {
      void this.sourcesService.triggerCrawl();
    }, NEWS_CRAWL_INTERVAL_MS);
    this.newsTimer.unref();

    this.predictionTimer = setInterval(() => {
      if (isIstMarketOpen()) {
        void this.predictionsService.refreshActive();
      }
    }, PREDICTION_REFRESH_INTERVAL_MS);
    this.predictionTimer.unref();
  }

  onModuleDestroy(): void {
    if (this.newsTimer) {
      clearInterval(this.newsTimer);
      this.newsTimer = null;
    }
    if (this.predictionTimer) {
      clearInterval(this.predictionTimer);
      this.predictionTimer = null;
    }
  }
}
