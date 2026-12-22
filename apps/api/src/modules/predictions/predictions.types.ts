/**
 * @file apps/api/src/modules/predictions/predictions.types.ts
 * @description Shared TypeScript interfaces for predictions ledger, scanner setups, and option price estimates.
 */

import type { TradeDirection } from "@quant-ai/shared-types";

export interface ScannerSetup {
  readonly symbol: string;
  readonly name: string;
  readonly sector: string;
  readonly direction: TradeDirection.LONG | TradeDirection.SHORT;
  readonly horizon: string;
  readonly strategySlug: string;
  readonly strategyName: string;
  readonly strategyVersion: string;
  readonly suggestedEntry: number;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly riskReward: number;
  readonly atr14: number;
  readonly ema9: number;
  readonly ema21: number;
  readonly structureEvent: string;
  readonly confidence: string;
  readonly freshness: string;
  readonly sourceTs: string;
  readonly scannedAt: string;
  readonly reasoning: string;
}

export interface PredictionResourceItem {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly source: string;
  readonly publishedAt: string | null;
}

export interface PredictionPricePoint {
  readonly eventType: string;
  readonly eventAt: string;
  readonly price: number;
}

export interface PredictionListItem {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly direction: string;
  readonly horizon: string;
  readonly status: string;
  readonly strategyName: string;
  readonly strategyVersion: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly moveFromEntryPct: number | null;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly riskReward: number;
  readonly reasoning: string;
  readonly invalidationConditions: string;
  readonly confidenceMethodology: string;
  readonly publishedAt: string;
  readonly freshness: string;
  readonly resources: readonly PredictionResourceItem[];
  readonly priceHistory: readonly PredictionPricePoint[];
}

export interface EstimatedOptionQuote {
  readonly price: number;
  readonly spot: number;
  readonly vix: number;
  readonly daysToExpiry: number;
  readonly freshness: string;
}
