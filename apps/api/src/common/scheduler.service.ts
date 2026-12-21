/**
 * @file apps/api/src/common/scheduler.service.ts
 * @description Lightweight background scheduler refreshing public news feeds periodically without blocking API boot.
 */

import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { SourcesService } from "../modules/sources/sources.service";

const NEWS_CRAWL_INTERVAL_MS = 30 * 60_000;

@Injectable()
export class SchedulerService implements OnModuleInit, OnModuleDestroy {
  private newsTimer: NodeJS.Timeout | null = null;

  constructor(private readonly sourcesService: SourcesService) {}

  onModuleInit(): void {
    // Schedule non-blocking periodic news crawls.
    this.newsTimer = setInterval(() => {
      void this.sourcesService.triggerCrawl();
    }, NEWS_CRAWL_INTERVAL_MS);
    this.newsTimer.unref();
  }

  onModuleDestroy(): void {
    if (this.newsTimer) {
      clearInterval(this.newsTimer);
      this.newsTimer = null;
    }
  }
}
