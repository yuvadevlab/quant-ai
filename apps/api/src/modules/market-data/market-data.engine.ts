/**
 * @file apps/api/src/modules/market-data/market-data.engine.ts
 * @description Priority-ordered hybrid market-data engine with TTL caching, retries, circuit breakers, failover, and health snapshots.
 */

import { Injectable, Logger } from "@nestjs/common";
import { DataFreshness, type CircuitState, type IndexSnapshot } from "@quant-ai/shared-types";
import { ProviderCircuitBreaker, TtlCache, withRetries } from "./circuit-breaker.util";
import { YahooDelayedAdapter } from "./yahoo-delayed.adapter";

export interface ProviderHealthSnapshot {
  readonly providerId: string;
  readonly priority: number;
  readonly freshness: DataFreshness;
  readonly enabled: boolean;
  readonly circuitState: CircuitState;
  readonly consecutiveFailures: number;
  readonly lastSuccessAt: string | null;
  readonly lastErrorAt: string | null;
  readonly lastErrorMsg: string | null;
  readonly lastLatencyMs: number | null;
}

interface RegisteredProvider {
  readonly providerId: string;
  readonly priority: number;
  readonly freshness: DataFreshness;
  readonly enabled: boolean;
  readonly breaker: ProviderCircuitBreaker;
  readonly fetchIndices: () => Promise<readonly IndexSnapshot[]>;
}

const INDEX_CACHE_TTL_MS = 15_000;
const BREAKER_THRESHOLD = 3;
const BREAKER_COOLDOWN_MS = 30_000;

@Injectable()
export class MarketDataEngine {
  private readonly logger = new Logger(MarketDataEngine.name);
  private readonly cache = new TtlCache<readonly IndexSnapshot[]>(INDEX_CACHE_TTL_MS);
  private readonly providers: readonly RegisteredProvider[];

  constructor(private readonly yahooDelayedAdapter: YahooDelayedAdapter) {
    this.providers = [
      {
        providerId: "yahoo-delayed",
        priority: 1,
        freshness: DataFreshness.DELAYED,
        enabled: true,
        breaker: new ProviderCircuitBreaker({
          failureThreshold: BREAKER_THRESHOLD,
          cooldownMs: BREAKER_COOLDOWN_MS,
        }),
        fetchIndices: () => this.yahooDelayedAdapter.fetchIndexSnapshots(),
      },
    ];
  }

  async getIndexSnapshots(): Promise<{
    readonly indices: readonly IndexSnapshot[];
    readonly sourceAvailable: boolean;
    readonly activeProviderId: string | null;
  }> {
    const cached = this.cache.get();
    if (cached && cached.length > 0) {
      return {
        indices: cached,
        sourceAvailable: true,
        activeProviderId: cached[0]?.provenance.providerId ?? null,
      };
    }

    for (const provider of this.providers) {
      if (!provider.enabled || !provider.breaker.canAttempt()) continue;
      const started = performance.now();
      try {
        const result = await withRetries(() => provider.fetchIndices(), 2, 200);
        const elapsed = performance.now() - started;
        if (result.length > 0) {
          provider.breaker.recordSuccess(elapsed);
          this.cache.set(result);
          return {
            indices: result,
            sourceAvailable: true,
            activeProviderId: provider.providerId,
          };
        }
        provider.breaker.recordFailure(new Error("Empty index payload"), elapsed);
      } catch (error) {
        const elapsed = performance.now() - started;
        provider.breaker.recordFailure(error, elapsed);
        this.logger.warn(`Provider ${provider.providerId} failed; trying next fallback.`);
      }
    }

    const stale = this.cache.getStale();
    if (stale && stale.length > 0) {
      return {
        indices: stale.map((item) => ({
          ...item,
          provenance: { ...item.provenance, freshness: DataFreshness.STALE },
        })),
        sourceAvailable: true,
        activeProviderId: stale[0]?.provenance.providerId ?? null,
      };
    }

    return { indices: [], sourceAvailable: false, activeProviderId: null };
  }

  getProviderHealth(): readonly ProviderHealthSnapshot[] {
    return this.providers.map((provider) => ({
      providerId: provider.providerId,
      priority: provider.priority,
      freshness: provider.freshness,
      enabled: provider.enabled,
      ...provider.breaker.snapshot(),
    }));
  }
}
