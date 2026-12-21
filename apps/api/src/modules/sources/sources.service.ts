/**
 * @file apps/api/src/modules/sources/sources.service.ts
 * @description Non-blocking crawl orchestration respecting robots.txt, SSRF limits, rate limits, and deduplication.
 */

import { randomUUID } from "node:crypto";
import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import {
  CRAWL_DEFAULTS,
  CrawlJobStatus,
  DEFAULT_HTTP_TIMEOUTS,
  DataFreshness,
  RealtimeEventType,
  SourcePermission,
} from "@quant-ai/shared-types";
import type {
  CreateSourceInput,
  UpdateSourceInput,
} from "@quant-ai/validation";
import { RealtimeEventsService } from "../../common/realtime-events.service";
import {
  isPathAllowedByRobots,
  isSafeExternalHttpsUrl,
  parseRssOrAtomItems,
} from "./crawler.util";
import {
  SourcesRepository,
  type CrawlJobRecord,
} from "./sources.repository";

@Injectable()
export class SourcesService {
  private readonly robotsCache = new Map<
    string,
    { readonly fetchedAt: number; readonly body: string }
  >();

  constructor(
    private readonly repository: SourcesRepository,
    private readonly realtime: RealtimeEventsService,
  ) {}

  listSources() {
    return this.repository.listSources();
  }

  createSource(input: CreateSourceInput) {
    if (!isSafeExternalHttpsUrl(input.url)) {
      throw new BadRequestException(
        "Source URL must be a permitted external HTTPS URL.",
      );
    }
    const id = input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return this.repository.addSource({
      id: id || randomUUID().slice(0, 8),
      name: input.name,
      url: input.url,
      type: input.type,
      permission: input.permission,
      reliability: input.reliability,
      refreshMinutes: input.refreshMinutes,
      enabled: input.enabled,
      notes: input.notes ?? "",
    });
  }

  updateSource(id: string, input: UpdateSourceInput) {
    if (input.url !== undefined && !isSafeExternalHttpsUrl(input.url)) {
      throw new BadRequestException(
        "Source URL must be a permitted external HTTPS URL.",
      );
    }
    const updated = this.repository.updateSource(id, input);
    if (!updated) {
      throw new NotFoundException(`Intelligence source not found: ${id}`);
    }
    return updated;
  }

  listJobs() {
    return this.repository.listJobs();
  }

  getJob(id: string) {
    const job = this.repository.getJob(id);
    if (!job) {
      throw new NotFoundException(`Crawl job not found: ${id}`);
    }
    return job;
  }

  getNewsSnapshot() {
    const items = this.repository.listItems(20);
    return {
      freshness:
        items.length > 0 ? DataFreshness.LIVE : DataFreshness.UNAVAILABLE,
      items,
      checkedAt: new Date().toISOString(),
    };
  }

  /** Queues an asynchronous background crawl job and returns immediately. */
  triggerCrawl(sourceIds?: readonly string[]): CrawlJobRecord {
    const targetCount = this.repository.listSources().filter((source) => {
      if (!source.enabled) return false;
      if (source.permission !== SourcePermission.ALLOWED) return false;
      if (sourceIds && sourceIds.length > 0 && !sourceIds.includes(source.id)) {
        return false;
      }
      return true;
    }).length;

    const job: CrawlJobRecord = {
      id: randomUUID(),
      status: CrawlJobStatus.QUEUED,
      totalSources: targetCount,
      completedSources: 0,
      overallPct: 0,
      discoveredCount: 0,
      completedCount: 0,
      skippedCount: 0,
      failedCount: 0,
      currentSource: null,
      errorMessage: null,
      startedAt: null,
      finishedAt: null,
      createdAt: new Date().toISOString(),
    };
    this.repository.createJob(job);

    void this.executeCrawlJob(job, sourceIds);
    return job;
  }

  async ensureInitialCrawl(): Promise<void> {
    if (this.repository.listItems(1).length > 0) return;
    if (
      this.repository
        .listJobs(3)
        .some(
          (j) =>
            j.status === CrawlJobStatus.QUEUED ||
            j.status === CrawlJobStatus.RUNNING,
        )
    ) {
      return;
    }
    this.triggerCrawl();
  }

  private async isAllowedByRobots(url: URL): Promise<boolean> {
    const origin = url.origin;
    const now = Date.now();
    const cached = this.robotsCache.get(origin);
    if (cached && now - cached.fetchedAt < CRAWL_DEFAULTS.ROBOTS_CACHE_TTL_MS) {
      return isPathAllowedByRobots(
        cached.body,
        url.pathname,
        CRAWL_DEFAULTS.USER_AGENT,
      );
    }
    try {
      const res = await fetch(`${origin}/robots.txt`, {
        headers: { "user-agent": CRAWL_DEFAULTS.USER_AGENT },
        signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.HEALTH_PROBE_MS),
      });
      const body = res.ok ? await res.text() : "";
      this.robotsCache.set(origin, { fetchedAt: now, body });
      return isPathAllowedByRobots(body, url.pathname, CRAWL_DEFAULTS.USER_AGENT);
    } catch {
      this.robotsCache.set(origin, { fetchedAt: now, body: "" });
      return true;
    }
  }

  private async executeCrawlJob(
    job: CrawlJobRecord,
    sourceIds?: readonly string[],
  ): Promise<void> {
    job.status = CrawlJobStatus.RUNNING;
    job.startedAt = new Date().toISOString();
    this.realtime.emit(RealtimeEventType.CRAWL_STARTED, { ...job });

    const targets = this.repository.listSources().filter((source) => {
      if (!source.enabled) return false;
      if (source.permission !== SourcePermission.ALLOWED) return false;
      if (sourceIds && sourceIds.length > 0 && !sourceIds.includes(source.id)) {
        return false;
      }
      return true;
    });
    job.totalSources = targets.length;

    for (const source of targets) {
      job.currentSource = source.name;
      this.realtime.emit(RealtimeEventType.CRAWL_PROGRESS, { ...job });
      if (!isSafeExternalHttpsUrl(source.url)) {
        job.failedCount += 1;
        this.repository.recordError(source.id, "Blocked by SSRF guard");
        job.completedSources += 1;
        job.overallPct =
          job.totalSources > 0
            ? Math.round((job.completedSources / job.totalSources) * 100)
            : 100;
        this.realtime.emit(RealtimeEventType.CRAWL_PROGRESS, { ...job });
        continue;
      }

      try {
        const parsedUrl = new URL(source.url);
        const allowed = await this.isAllowedByRobots(parsedUrl);
        if (!allowed) {
          job.skippedCount += 1;
          this.repository.recordError(source.id, "Disallowed by robots.txt");
          continue;
        }

        const res = await fetch(source.url, {
          headers: { "user-agent": CRAWL_DEFAULTS.USER_AGENT },
          redirect: "manual",
          signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.MARKET_DATA_MS),
        });

        if (res.status >= 300 && res.status < 400) {
          job.skippedCount += 1;
          this.repository.recordError(
            source.id,
            `Redirect blocked for safety (HTTP ${res.status})`,
          );
          continue;
        }
        if (!res.ok) {
          job.failedCount += 1;
          this.repository.recordError(source.id, `HTTP ${res.status}`);
          continue;
        }

        const xml = await res.text();
        if (xml.length > CRAWL_DEFAULTS.MAX_FEED_BYTES) {
          job.failedCount += 1;
          this.repository.recordError(source.id, "Feed exceeds size limit");
          continue;
        }

        const extracted = parseRssOrAtomItems(xml).slice(
          0,
          CRAWL_DEFAULTS.MAX_ITEMS_PER_SOURCE,
        );
        job.discoveredCount += extracted.length;

        let addedForSource = 0;
        const ingestedAt = new Date().toISOString();
        for (const item of extracted) {
          const inserted = this.repository.upsertItem({
            id: item.contentHash.slice(0, 16),
            sourceId: source.id,
            source: source.name,
            reliability: source.reliability,
            title: item.title,
            url: item.url,
            canonicalUrl: item.canonicalUrl,
            contentHash: item.contentHash,
            summary: item.summary,
            publishedAt: item.publishedAt,
            ingestedAt,
            symbols: item.symbols,
            sectors: item.sectors,
          });
          if (inserted) {
            addedForSource += 1;
            job.completedCount += 1;
          } else {
            job.skippedCount += 1;
          }
        }

        const existingCount = this.repository.getHealth(source.id).itemCount;
        this.repository.recordSuccess(source.id, existingCount + addedForSource);
      } catch (err) {
        job.failedCount += 1;
        this.repository.recordError(
          source.id,
          err instanceof Error ? err.message : "Crawl failed",
        );
      }

      job.completedSources += 1;
      job.overallPct =
        job.totalSources > 0
          ? Math.round((job.completedSources / job.totalSources) * 100)
          : 100;
      this.realtime.emit(RealtimeEventType.CRAWL_PROGRESS, { ...job });
    }

    job.currentSource = null;
    job.overallPct = 100;
    job.finishedAt = new Date().toISOString();
    job.status =
      job.failedCount > 0 && job.completedCount === 0 && job.skippedCount === 0
        ? CrawlJobStatus.FAILED
        : CrawlJobStatus.COMPLETED;
    this.realtime.emit(RealtimeEventType.CRAWL_COMPLETED, { ...job });
  }
}
