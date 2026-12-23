/**
 * @file apps/web/src/lib/ui-copy/core.ts
 * @description Core navigation, branding, topbar, freshness, live analysis, and footer UI copy.
 */

import {
  AppRoute,
  ChartInterval,
  ChartRange,
  DataFreshness,
  NavGroupKey,
  VIX_REGIME_THRESHOLDS,
} from "@quant-ai/shared-types";

export const CORE_UI_COPY = {
  brand: {
    name: "QuantAI",
    tagline: "Indian Market Intelligence",
  },
  topbar: {
    sessionOpen: "Market Open",
    sessionPreOpen: "Pre-Open",
    sessionClosed: "Market Closed",
    expiryLabel: "Exp:",
    expiryToday: "Today",
  },
  nav: [
    {
      route: AppRoute.HOME,
      label: "Live Analysis",
      shortLabel: "Overview",
      group: NavGroupKey.OVERVIEW,
    },
    {
      route: AppRoute.PREDICTIONS,
      label: "Predictions",
      shortLabel: "Calls",
      group: NavGroupKey.RESEARCH,
    },
    {
      route: AppRoute.OPTIONS,
      label: "Options Lab",
      shortLabel: "Options",
      group: NavGroupKey.RESEARCH,
    },
    {
      route: AppRoute.ASSISTANT,
      label: "Assistant",
      shortLabel: "Chat",
      group: NavGroupKey.RESEARCH,
    },
    {
      route: AppRoute.STRATEGY_LAB,
      label: "Strategy Lab",
      shortLabel: "Lab",
      group: NavGroupKey.PERFORMANCE,
    },
    {
      route: AppRoute.ANALYTICS,
      label: "Analytics",
      shortLabel: "Stats",
      group: NavGroupKey.PERFORMANCE,
    },
    { route: AppRoute.CONFIG, label: "Config", shortLabel: "Config", group: NavGroupKey.WORKSPACE },
  ],
  navGroups: {
    [NavGroupKey.OVERVIEW]: "Overview",
    [NavGroupKey.RESEARCH]: "Research",
    [NavGroupKey.PERFORMANCE]: "Performance",
    [NavGroupKey.WORKSPACE]: "Workspace",
  },
  theme: {
    toggleToDark: "Switch to dark theme",
    toggleToLight: "Switch to light theme",
    darkLabel: "Dark",
    lightLabel: "Light",
  },
  freshness: {
    [DataFreshness.LIVE]: "Live",
    [DataFreshness.DELAYED]: "Delayed",
    [DataFreshness.EOD]: "EOD",
    [DataFreshness.HISTORICAL]: "Historical",
    [DataFreshness.STALE]: "Stale",
    [DataFreshness.ESTIMATED]: "Estimated",
    [DataFreshness.UNAVAILABLE]: "Unavailable",
  },
  liveAnalysis: {
    eyebrow: "Daily brief",
    title: "Live Analysis",
    subtitle: "Market pulse and real-time data freshness in one calm workspace.",
    insightKicker: "Market brief",
    insightTitleLive: "Live data connected — stay disciplined on risk levels.",
    insightTitleOffline: "Awaiting live market feed connection.",
    insightBodyLive:
      "Track benchmark indices alongside active option calls and verified performance metrics. Avoid chasing extended moves outside stated entry triggers.",
    insightBodyOffline:
      "Connect your market data provider to populate real-time index ticks, option Greeks, and breadth signals. No synthetic prices are shown.",
    insightMetaRegimeLabel: "Volatility regime",
    insightMetaFreshnessLabel: "Data status",
    insightMetaUnavailable: "Awaiting feed",
    breadthHeading: "Market Breadth & Leadership",
    breadthEmptyTitle: "Breadth feed not connected",
    breadthEmptyDescription:
      "Advancers, decliners, and sector rotation bars appear automatically once the market-breadth feed is enabled.",
    indicesHeading: "Benchmark Indices",
    freshnessLabel: "Data Status",
    providerNotice:
      "Public index source is currently unavailable. Zero synthetic or fabricated prices are rendered.",
    emptyValue: "—",
    chartHeading: "Index Price Chart",
    chartModeNative: "Line",
    chartModeCandles: "Candles",
    chartOpenTradingView: "TradingView",
    chartUnavailable: "Historical index bars are temporarily unavailable.",
    chartLoading: "Loading chart data...",
    chartHighLabel: "High:",
    chartLowLabel: "Low:",
    chartRanges: [
      { key: ChartRange.D1, label: ChartRange.D1 },
      { key: ChartRange.D5, label: ChartRange.D5 },
      { key: ChartRange.M1, label: ChartRange.M1 },
      { key: ChartRange.M3, label: ChartRange.M3 },
      { key: ChartRange.M6, label: ChartRange.M6 },
      { key: ChartRange.Y1, label: ChartRange.Y1 },
      { key: ChartRange.ALL, label: ChartRange.ALL },
    ],
    chartIntervalLabel: "Interval:",
    chartIntervalAuto: "Auto",
    chartStats: {
      open: "Open",
      prevClose: "Prev close",
      high: "High",
      low: "Low",
      week52High: "52-wk high",
      week52Low: "52-wk low",
    },
    chartIntervals: [
      { key: ChartInterval.M1, label: ChartInterval.M1 },
      { key: ChartInterval.M3, label: ChartInterval.M3 },
      { key: ChartInterval.M5, label: ChartInterval.M5 },
      { key: ChartInterval.M15, label: ChartInterval.M15 },
      { key: ChartInterval.M30, label: ChartInterval.M30 },
      { key: ChartInterval.H1, label: ChartInterval.H1 },
      { key: ChartInterval.D1, label: ChartRange.D1 },
    ],
    activeCallsHeading: "Active Index Option Calls",
    attentionHeading: "Attention Needed",
    viewAllCalls: "View all calls",
    noActiveCalls: "No active index option calls yet. Run Scan for Setups below.",
    performanceHeading: "Performance Snapshot",
    viewAnalytics: "View analytics",
    vixCalm: `Calm Regime (< ${VIX_REGIME_THRESHOLDS.calmMax})`,
    vixNormal: `Normal Regime (${VIX_REGIME_THRESHOLDS.calmMax}–${VIX_REGIME_THRESHOLDS.normalMax})`,
    vixElevated: `Elevated Volatility (> ${VIX_REGIME_THRESHOLDS.normalMax})`,
    entryPrefix: "Entry",
    stopPrefix: "SL",
    targetPrefix: "T1",
  },
  liveStatus: {
    apiOffline: "API Offline",
    providerNotConnected: "No Feed Connected",
    connected: "Connected",
  },
  footer: {
    disclaimer:
      "Not a SEBI-registered investment advisor. For educational and research purposes only — not financial advice.",
  },
} as const;
