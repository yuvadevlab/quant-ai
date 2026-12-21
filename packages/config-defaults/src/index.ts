/**
 * @file packages/config-defaults/src/index.ts
 * @description Centralized default business configuration, freshness thresholds, and statutory cost schedules.
 */

import {
  ConfigNamespace,
  IntrabarFillPolicy,
  MarketDataProviderId,
} from "@quant-ai/shared-types";

/** Maps each market-data provider to the environment variable holding its access token. */
export const MARKET_DATA_PROVIDER_TOKEN_ENV: Record<MarketDataProviderId, string> = {
  [MarketDataProviderId.UPSTOX]: "UPSTOX_ACCESS_TOKEN",
  [MarketDataProviderId.FYERS]: "FYERS_ACCESS_TOKEN",
  [MarketDataProviderId.DHAN]: "DHAN_ACCESS_TOKEN",
};

/** Default local service base URLs used when environment overrides are unset. */
export const DEFAULT_SERVICE_URLS = {
  WEB: "http://localhost:3003",
  API: "http://localhost:4003",
  QUANT_ENGINE: "http://localhost:8003",
  AI_STUDIO_GATEWAY: "http://localhost:8002",
} as const;

/** Default freshness thresholds in milliseconds (never hardcoded inside services). */
export const DEFAULT_FRESHNESS_CONFIG = {
  liveMaxAgeMs: 15_000,
  delayedMaxAgeMs: 900_000,
  staleMaxAgeMs: 86_400_000,
  pollIntervalOpenMs: 5_000,
  pollIntervalClosedMs: 300_000,
} as const;

/** Default indicator period settings. */
export const DEFAULT_INDICATOR_PERIODS = {
  emaFast: 9,
  emaMid: 21,
  emaSlow: 50,
  emaTrend: 200,
  atr: 14,
  rsi: 14,
  rsiShort: 2,
  adx: 14,
  supertrendAtr: 10,
  supertrendMultiplier: 3.0,
  bollingerPeriod: 20,
  bollingerStdDev: 2.0,
  swingPivotWidth: 2,
} as const;

/** Versioned Indian statutory cost schedule defaults (percentage fractions). */
export const DEFAULT_RISK_AND_COSTS = {
  scheduleVersion: "IN-2026-V1",
  effectiveFrom: "2026-01-01",
  intrabarPolicy: IntrabarFillPolicy.STOP_FIRST,
  intradayEquity: {
    brokerageCapInr: 20,
    brokeragePct: 0.0003,
    sttSellPct: 0.00025,
    exchangeTxnPctPerSide: 0.0000297,
    sebiPctPerSide: 0.000001,
    stampBuyPct: 0.00003,
    gstPct: 0.18,
    slippageBpsPerSide: 2,
  },
  deliveryEquity: {
    brokeragePct: 0,
    sttPctPerSide: 0.001,
    exchangeTxnPctPerSide: 0.0000297,
    sebiPctPerSide: 0.000001,
    stampBuyPct: 0.00015,
    dpChargeSellInr: 15.93,
    gstPct: 0.18,
    slippageBpsPerSide: 5,
  },
} as const;

/** Default canonical config baselines keyed by ConfigNamespace. */
export const DEFAULT_CONFIG_BASELINES: Record<ConfigNamespace, Record<string, unknown>> = {
  [ConfigNamespace.MARKET_DATA_PROVIDERS]: {
    priority: Object.values(MarketDataProviderId),
    timeoutMs: 8_000,
  },
  [ConfigNamespace.REFRESH_AND_FRESHNESS]: DEFAULT_FRESHNESS_CONFIG,
  [ConfigNamespace.INDICATOR_PERIODS]: DEFAULT_INDICATOR_PERIODS,
  [ConfigNamespace.STRATEGY_PARAMETERS]: {
    maxCallsPerDay: 5,
    minRiskReward: 1.5,
  },
  [ConfigNamespace.OPTIONS_THRESHOLDS]: {
    minOpenInterest: 10_000,
    maxBidAskSpreadPct: 5.0,
    ivRankMinHistoryDays: 20,
  },
  [ConfigNamespace.RISK_AND_COSTS]: DEFAULT_RISK_AND_COSTS,
  [ConfigNamespace.NEWS_SOURCES]: {
    minRelevanceScore: 0.4,
    dedupeWindowHours: 24,
  },
  [ConfigNamespace.AI_PROFILE_REFS]: {
    assistantProfileSlug: "quant-research-assistant",
    newsSummaryProfileSlug: "quant-news-summarizer",
  },
  [ConfigNamespace.SCHEDULES]: {
    marketSnapshotCron: "*/5 9-15 * * 1-5",
    eodArchiveCron: "30 16 * * 1-5",
  },
};

/** Canonical benchmark indices displayed on Market Overview. */
export const CORE_INDICES = [
  { symbol: "NIFTY", name: "NIFTY 50" },
  { symbol: "BANKNIFTY", name: "NIFTY BANK" },
  { symbol: "SENSEX", name: "BSE SENSEX" },
  { symbol: "INDIAVIX", name: "INDIA VIX" },
] as const;
