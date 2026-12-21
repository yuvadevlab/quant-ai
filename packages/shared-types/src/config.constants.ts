/**
 * @file packages/shared-types/src/config.constants.ts
 * @description Versioned statutory cost schedules and default configuration baselines.
 */

import {
  ConfigNamespace,
  IntrabarFillPolicy,
} from "./enums";
import { CRAWL_DEFAULTS, DEFAULT_INTELLIGENCE_SOURCES } from "./sources.constants";
import {
  DEFAULT_FRESHNESS_CONFIG,
  DEFAULT_INDICATOR_PERIODS,
} from "./market.constants";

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
export const DEFAULT_CONFIG_BASELINES: Record<
  ConfigNamespace,
  Record<string, unknown>
> = {
  [ConfigNamespace.INTELLIGENCE_SOURCES]: {
    enabledSourceIds: DEFAULT_INTELLIGENCE_SOURCES.map((s) => s.id),
    respectRobotsTxt: true,
    maxItemsPerSource: CRAWL_DEFAULTS.MAX_ITEMS_PER_SOURCE,
    minDomainIntervalMs: CRAWL_DEFAULTS.MIN_DOMAIN_INTERVAL_MS,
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
