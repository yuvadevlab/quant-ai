/**
 * @file packages/shared-types/src/contracts.ts
 * @description Shared API payload contracts with mandatory data-freshness provenance.
 */

import type {
  CallHorizon,
  DataFreshness,
  MarketSession,
  PredictionStatus,
  TradeDirection,
} from "./enums.js";

/** Mandatory freshness and provenance envelope on every market-data response. */
export interface ProvenanceEnvelope {
  readonly providerId: string;
  readonly freshness: DataFreshness;
  readonly sourceTs: string | null;
  readonly providerTs: string | null;
  readonly ingestedAt: string;
  readonly ageMs: number | null;
}

/** Core index quote item displayed on Market Overview. */
export interface IndexSnapshot {
  readonly symbol: string;
  readonly name: string;
  readonly last: number | null;
  readonly change: number | null;
  readonly changePct: number | null;
  readonly previousClose: number | null;
  readonly provenance: ProvenanceEnvelope;
}

/** Market overview response contract. */
export interface MarketOverviewResponse {
  readonly session: MarketSession;
  readonly indices: readonly IndexSnapshot[];
  readonly note: string;
}

/** Immutable trading call summary DTO. */
export interface PredictionSummary {
  readonly id: string;
  readonly symbol: string;
  readonly direction: TradeDirection;
  readonly horizon: CallHorizon;
  readonly status: PredictionStatus;
  readonly strategyName: string;
  readonly strategyVersion: string;
  readonly configVersionId: string;
  readonly suggestedEntry: number;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly riskReward: number;
  readonly publishedAt: string;
}

/** Separated opportunity-level vs simulated trade-level performance metrics. */
export interface PerformanceSummaryResponse {
  readonly opportunityMetrics: {
    readonly totalPublished: number;
    readonly triggered: number;
    readonly missedEntryRate: number | null;
  };
  readonly tradeMetrics: {
    readonly closedTrades: number;
    readonly winRate: number | null;
    readonly avgR: number | null;
    readonly profitFactor: number | null;
    readonly maxDrawdownR: number | null;
  };
}
