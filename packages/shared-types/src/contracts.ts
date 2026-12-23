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
} from "./enums";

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

/** Sector daily move entry rendered in breadth & leadership panels. */
export interface SectorMove {
  readonly name: string;
  readonly changePct: number;
  readonly relativeStrengthPct: number;
}

/** Market breadth snapshot returned by GET /api/v1/market/breadth. */
export interface MarketBreadthResponse {
  readonly advancers: number;
  readonly decliners: number;
  readonly adRatio: number;
  readonly vix: number | null;
  readonly vixChangePct: number | null;
  readonly regime: string;
  readonly bias: string;
  readonly invalidation: string;
  readonly sectors: readonly SectorMove[];
  readonly freshness: DataFreshness;
  readonly capturedAt: string | null;
}

/** Structured AI market insight returned by GET /api/v1/market/insight. */
export interface MarketInsightResponse {
  readonly kicker: string;
  readonly title: string;
  readonly summary: string;
  readonly watchLabel: string;
  readonly watchValue: string;
  readonly riskLabel: string;
  readonly riskValue: string;
  readonly generatedAt: string;
}

/** Stock watchlist entry returned by /api/v1/research. */
export interface WatchlistItemDto {
  readonly id: string;
  readonly symbol: string;
  readonly company: string;
  readonly price: number | null;
  readonly changePct: number | null;
  readonly signal: string;
  readonly coverageStatus: string;
  readonly freshness: DataFreshness;
}
