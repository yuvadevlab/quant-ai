/**
 * @file packages/shared-types/src/market.constants.ts
 * @description Market session schedule, freshness age thresholds, and default indicator periods.
 */

/** Default freshness thresholds in milliseconds. */
export const DEFAULT_FRESHNESS_CONFIG = {
  liveMaxAgeMs: 15_000,
  delayedMaxAgeMs: 900_000,
  staleMaxAgeMs: 86_400_000,
  pollIntervalOpenMs: 5_000,
  pollIntervalClosedMs: 300_000,
} as const;

/** Indian equity session boundaries (minutes from midnight IST). */
export const MARKET_SESSION_CONFIG = {
  timezone: "Asia/Kolkata",
  preOpenStartMin: 540,
  marketOpenMin: 555,
  marketCloseMin: 930,
  postCloseEndMin: 960,
} as const;

/** Default technical indicator period settings. */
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
