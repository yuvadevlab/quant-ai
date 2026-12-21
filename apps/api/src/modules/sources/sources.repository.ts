/**
 * @file apps/api/src/modules/sources/sources.repository.ts
 * @description In-memory registry of public crawlable sources, health metrics, extracted items, and async crawl jobs.
 */

import { Injectable } from "@nestjs/common";
import {
  CrawlJobStatus,
  DEFAULT_INTELLIGENCE_SOURCES,
  DataFreshness,
  type PublicSourceDefinition,
  type ReliabilityTier,
  type SourcePermission,
  type SourceType,
} from "@quant-ai/shared-types";

export interface SourceHealthState {
  readonly sourceId: string;
  readonly freshness: DataFreshness;
  readonly lastSuccessAt: string | null;
  readonly lastErrorAt: string | null;
  readonly lastErrorMsg: string | null;
  readonly consecutiveErrors: number;
  readonly itemCount: number;
}

export interface StoredNewsItem {
  readonly id: string;
  readonly sourceId: string;
  readonly source: string;
  readonly reliability: ReliabilityTier;
  readonly title: string;
  readonly url: string;
  readonly canonicalUrl: string;
  readonly contentHash: string;
  readonly summary: string | null;
  readonly publishedAt: string | null;
  readonly ingestedAt: string;
  readonly symbols: readonly string[];
  readonly sectors: readonly string[];
}

export interface CrawlJobRecord {
  id: string;
  status: CrawlJobStatus;
  totalSources: number;
  completedSources: number;
  overallPct: number;
  discoveredCount: number;
  completedCount: number;
  skippedCount: number;
  failedCount: number;
  currentSource: string | null;
  errorMessage: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
}

@Injectable()
export class SourcesRepository {
  private readonly sources = new Map<string, PublicSourceDefinition>();
  private readonly health = new Map<string, SourceHealthState>();
  private readonly itemsByHash = new Map<string, StoredNewsItem>();
  private readonly seenUrls = new Set<string>();
  private readonly jobs = new Map<string, CrawlJobRecord>();

  constructor() {
    for (const source of DEFAULT_INTELLIGENCE_SOURCES) {
      this.sources.set(source.id, source);
      this.health.set(source.id, {
        sourceId: source.id,
        freshness: DataFreshness.UNAVAILABLE,
        lastSuccessAt: null,
        lastErrorAt: null,
        lastErrorMsg: null,
        consecutiveErrors: 0,
        itemCount: 0,
      });
    }
  }

  listSources(): readonly (PublicSourceDefinition & {
    readonly health: SourceHealthState;
  })[] {
    return Array.from(this.sources.values()).map((source) => ({
      ...source,
      health: this.getHealth(source.id),
    }));
  }

  findSourceById(id: string): PublicSourceDefinition | undefined {
    return this.sources.get(id);
  }

  addSource(input: {
    readonly id: string;
    readonly name: string;
    readonly url: string;
    readonly type: SourceType;
    readonly permission: SourcePermission;
    readonly reliability: ReliabilityTier;
    readonly refreshMinutes: number;
    readonly enabled: boolean;
    readonly notes: string;
  }): PublicSourceDefinition {
    const record: PublicSourceDefinition = { ...input };
    this.sources.set(record.id, record);
    this.health.set(record.id, {
      sourceId: record.id,
      freshness: DataFreshness.UNAVAILABLE,
      lastSuccessAt: null,
      lastErrorAt: null,
      lastErrorMsg: null,
      consecutiveErrors: 0,
      itemCount: 0,
    });
    return record;
  }

  updateSource(
    id: string,
    patch: Partial<Omit<PublicSourceDefinition, "id">>,
  ): PublicSourceDefinition | null {
    const existing = this.sources.get(id);
    if (!existing) return null;
    const updated: PublicSourceDefinition = { ...existing, ...patch };
    this.sources.set(id, updated);
    return updated;
  }

  getHealth(sourceId: string): SourceHealthState {
    return (
      this.health.get(sourceId) ?? {
        sourceId,
        freshness: DataFreshness.UNAVAILABLE,
        lastSuccessAt: null,
        lastErrorAt: null,
        lastErrorMsg: null,
        consecutiveErrors: 0,
        itemCount: 0,
      }
    );
  }

  recordSuccess(sourceId: string, itemCount: number): void {
    const now = new Date().toISOString();
    this.health.set(sourceId, {
      sourceId,
      freshness: itemCount > 0 ? DataFreshness.LIVE : DataFreshness.DELAYED,
      lastSuccessAt: now,
      lastErrorAt: this.getHealth(sourceId).lastErrorAt,
      lastErrorMsg: null,
      consecutiveErrors: 0,
      itemCount,
    });
  }

  recordError(sourceId: string, message: string): void {
    const prev = this.getHealth(sourceId);
    this.health.set(sourceId, {
      ...prev,
      freshness: prev.lastSuccessAt
        ? DataFreshness.STALE
        : DataFreshness.UNAVAILABLE,
      lastErrorAt: new Date().toISOString(),
      lastErrorMsg: message,
      consecutiveErrors: prev.consecutiveErrors + 1,
    });
  }

  upsertItem(item: StoredNewsItem): boolean {
    if (
      this.itemsByHash.has(item.contentHash) ||
      this.seenUrls.has(item.canonicalUrl)
    ) {
      return false;
    }
    this.itemsByHash.set(item.contentHash, item);
    this.seenUrls.add(item.canonicalUrl);
    return true;
  }

  listItems(limit = 20): readonly StoredNewsItem[] {
    return Array.from(this.itemsByHash.values())
      .sort((a, b) => {
        const ta = a.publishedAt ? Date.parse(a.publishedAt) : 0;
        const tb = b.publishedAt ? Date.parse(b.publishedAt) : 0;
        return tb - ta;
      })
      .slice(0, limit);
  }

  createJob(job: CrawlJobRecord): CrawlJobRecord {
    this.jobs.set(job.id, job);
    return job;
  }

  getJob(id: string): CrawlJobRecord | undefined {
    return this.jobs.get(id);
  }

  listJobs(limit = 10): readonly CrawlJobRecord[] {
    return Array.from(this.jobs.values())
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, limit);
  }
}
