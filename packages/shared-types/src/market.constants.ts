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

/** Deterministic Setup Score bounds and tier cutoffs (0–100 scale). */
export const SETUP_SCORE_THRESHOLDS = {
  min: 5,
  max: 95,
  base: 60,
  strongMin: 68,
  moderateMin: 45,
  targetHitScore: 95,
  invalidatedScore: 15,
  liveFreshnessBonus: 5,
  strongMovePct: 20,
  moderateMovePct: 8,
  smallMovePct: 1,
  adverseSmallPct: -3,
  adverseModeratePct: -10,
  adverseLargePct: -20,
  strongMoveBonus: 25,
  moderateMoveBonus: 16,
  smallMoveBonus: 8,
  adverseSmallPenalty: -10,
  adverseModeratePenalty: -20,
  adverseLargePenalty: -30,
  expiryTodayPenalty: -20,
  expiryOneDayPenalty: -10,
  longDteMin: 5,
  longDteBonus: 10,
  normalDteBonus: 4,
} as const;

/** India VIX regime cutoffs for volatility labeling. */
export const VIX_REGIME_THRESHOLDS = {
  calmMax: 14,
  normalMax: 20,
} as const;

/** Position reminder rule cutoffs shared between evaluators and page guides. */
export const REMINDER_THRESHOLDS = {
  expiryExitAlertMin: 14 * 60,
  highThetaDays: 2,
  highThetaMovePct: 5,
  nearStopLossFraction: 0.25,
  bookPartialFraction: 0.8,
  liveStaleAgeMin: 30,
  msPerDay: 86_400_000,
  msPerMinute: 60_000,
} as const;

/** Public TradingView chart link base URL and symbol mappings for external tab inspection. */
export const TRADINGVIEW_EXTERNAL_CHART = {
  baseUrl: "https://www.tradingview.com/chart/",
  optionsChainBaseUrl: "https://in.tradingview.com/symbols/",
  symbols: {
    NIFTY: "NSE:NIFTY",
    BANKNIFTY: "NSE:BANKNIFTY",
    SENSEX: "BSE:SENSEX",
    VIX: "NSE:INDIAVIX",
    INDIAVIX: "NSE:INDIAVIX",
  } as Readonly<Record<string, string>>,
  optionsChainSlugs: {
    NIFTY: "NSE-NIFTY",
    BANKNIFTY: "NSE-BANKNIFTY",
    SENSEX: "BSE-SENSEX",
  } as Readonly<Record<string, string>>,
} as const;

/** Multi-tier stop-loss and target offsets relative to suggested entry. */
export const RISK_LADDER_OFFSETS = {
  slTightPct: 0.15,
  slBalancedPct: 0.25,
  slWidePct: 0.35,
  targetSafePct: 0.3,
  targetPrimaryPct: 0.5,
  targetRunnerPct: 0.8,
} as const;
