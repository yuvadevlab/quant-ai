/**
 * @file apps/web/src/lib/ui-copy.ts
 * @description Centralized UI copy catalog for QuantAI web workstation.
 */

import { AppRoute, ConfigNamespace, DataFreshness } from "@quant-ai/shared-types";

export const UI_COPY = {
  brand: {
    name: "QuantAI",
    tagline: "Indian Market Intelligence",
    researchBadge: "Personal Research",
  },
  nav: [
    { route: AppRoute.HOME, label: "Live Analysis" },
    { route: AppRoute.PREDICTIONS, label: "Predictions" },
    { route: AppRoute.ANALYTICS, label: "Analytics" },
    { route: AppRoute.ASSISTANT, label: "Assistant" },
    { route: AppRoute.CONFIG, label: "Config" },
    { route: AppRoute.OPTIONS, label: "Options Lab" },
    { route: AppRoute.STRATEGY_LAB, label: "Strategy Lab" },
  ],
  theme: {
    toggleToDark: "Switch to dark theme",
    toggleToLight: "Switch to light theme",
    darkLabel: "Dark",
    lightLabel: "Light",
  },
  freshness: {
    [DataFreshness.LIVE]: "Live",
    [DataFreshness.DELAYED]: "Delayed",
    [DataFreshness.STALE]: "Stale",
    [DataFreshness.UNAVAILABLE]: "Unavailable",
  },
  liveAnalysis: {
    title: "Live Analysis",
    subtitle:
      "Market pulse, live status, and supporting news & research resources in one calm workspace.",
    indicesHeading: "Benchmark Indices",
    newsHeading: "News & Evidence Resources",
    newsEmptyTitle: "No Live News Ingested",
    newsEmptyDescription:
      "Configure approved HTTPS RSS or corporate announcement feeds in Config to display deduplicated headlines alongside market moves.",
    freshnessLabel: "Data Status",
    providerNotice:
      "No market-data feed connected. Zero synthetic or fabricated prices are rendered.",
    emptyValue: "—",
  },
  predictions: {
    title: "Predictions & Live Tracking",
    subtitle:
      "What was predicted, what is happening now, and exact movement from the suggested entry price.",
    tableHeading: "Active & Historical Calls",
    tableHeaders: [
      "Symbol",
      "Side",
      "Suggested Entry",
      "Current Price",
      "Move From Entry",
      "Stop-Loss",
      "Target",
      "Status",
    ],
    emptyTitle: "No Published Predictions Yet",
    emptyDescription:
      "Every qualified call will appear permanently here with its suggested entry, live movement, stop-loss, targets, and immutable outcome log.",
  },
  analytics: {
    title: "Analytics & Accuracy",
    subtitle:
      "Win ratio, accuracy, movement from suggested entry, and risk-adjusted performance — separated honestly into opportunity and trade metrics.",
    opportunityHeading: "Opportunity Metrics (All Published Calls)",
    tradeHeading: "Trade Metrics (Triggered Calls Only)",
    emptyValue: "—",
    cards: {
      totalPublished: "Published Calls",
      triggered: "Triggered Calls",
      missedEntryRate: "Missed Entry Rate",
      winRate: "Win Ratio / Accuracy",
      closedTrades: "Closed Trades",
      avgR: "Average R",
      profitFactor: "Profit Factor",
      maxDrawdownR: "Max Drawdown (R)",
    },
    emptyTitle: "Waiting for Closed Predictions",
    emptyDescription:
      "Real win ratio, accuracy, and drawdown statistics appear automatically once live calls trigger and close. Zero artificial numbers are shown.",
  },
  config: {
    title: "Configuration Console",
    subtitle:
      "View active data, strategy, and risk defaults. Updates are versioned so changes can be reviewed or rolled back.",
    versionBadge: "v1 Active",
    namespaceLabels: {
      [ConfigNamespace.MARKET_DATA_PROVIDERS]: "Market Data Providers",
      [ConfigNamespace.REFRESH_AND_FRESHNESS]: "Refresh & Freshness",
      [ConfigNamespace.INDICATOR_PERIODS]: "Indicator Periods",
      [ConfigNamespace.STRATEGY_PARAMETERS]: "Strategy Parameters",
      [ConfigNamespace.OPTIONS_THRESHOLDS]: "Options Thresholds",
      [ConfigNamespace.RISK_AND_COSTS]: "Risk & Cost Schedule",
      [ConfigNamespace.NEWS_SOURCES]: "News Sources",
      [ConfigNamespace.AI_PROFILE_REFS]: "AI Profile References",
      [ConfigNamespace.SCHEDULES]: "Job Schedules",
    },
  },
  modules: {
    options: {
      title: "Options Lab",
      subtitle:
        "Black-76 option pricing, implied volatility solver, and Greeks calculator.",
      emptyTitle: "Option Chain Unavailable",
      emptyDescription:
        "Connect an Upstox, FYERS, or DhanHQ adapter to load live option chains, OI buildup, and IV skew.",
      calculator: {
        heading: "Black-76 Greeks & IV Calculator",
        forwardLabel: "Forward Price",
        strikeLabel: "Strike Price",
        daysLabel: "Days to Expiry",
        rateLabel: "Risk-Free Rate (%)",
        sideLabel: "Option Side",
        sideCall: "CE (Call)",
        sidePut: "PE (Put)",
        sigmaLabel: "Implied Volatility (%)",
        marketPriceLabel: "Market Price (optional, solves IV)",
        submitLabel: "Calculate Greeks",
        loadingLabel: "Calculating...",
        resultsHeading: "Computed Greeks",
        metricPrice: "Theoretical Price",
        metricIv: "Implied Volatility",
        metricDelta: "Delta",
        metricGamma: "Gamma",
        metricTheta: "Theta (per day)",
        metricVega: "Vega (per 1% IV)",
        errorInvalid:
          "Enter positive numeric values for forward, strike, and days to expiry.",
        errorMissingVol: "Provide either Implied Volatility or Market Price.",
        errorRequest: "Unable to reach QuantAI API or quant-engine.",
      },
    },
    strategyLab: {
      title: "Strategy Lab",
      subtitle:
        "Versioned strategy evaluation, conservative stop-first intrabar fills, gap-through-stop simulation, and Indian statutory cost schedules.",
      emptyTitle: "No Backtest Runs Yet",
      emptyDescription:
        "Run the engine verifier below with your own OHLC bar payload to inspect net-of-cost trades and drawdown.",
      runner: {
        heading: "Backtest Engine Runner",
        modeLabel: "Execution Mode",
        modeIntraday: "Intraday (MIS)",
        modeDelivery: "Delivery (CNC)",
        notionalLabel: "Notional (INR)",
        payloadLabel: "Bars & Signals JSON (synthetic test payload allowed)",
        submitLabel: "Run Backtest",
        loadingLabel: "Running...",
        metricsHeading: "Backtest Metrics",
        tradesHeading: "Simulated Trades",
        metricCostVersion: "Cost Schedule",
        metricCostPct: "Round-Trip Cost",
        metricClosed: "Closed Trades",
        metricWinRate: "Win Rate",
        metricAvgR: "Average R",
        metricTotalR: "Total R",
        metricMaxDd: "Max Drawdown (R)",
        metricPf: "Profit Factor",
        tableHeaders: [
          "Entry TS",
          "Exit TS",
          "Side",
          "Entry",
          "Exit",
          "Outcome",
          "Net R",
          "Bars",
        ],
        errorInvalidJson: "Invalid JSON payload for bars/signals.",
        errorRequest: "Unable to reach QuantAI API or quant-engine.",
        emptyMetric: "—",
      },
    },
    assistant: {
      title: "AI Research Assistant",
      subtitle:
        "Evidence synthesis and market explanations routed through DevLab AI Studio Gateway.",
      gatewayReadyBadge: "Gateway Connected",
      gatewayUnconfiguredBadge: "Setup Needed",
      gatewayOfflineBadge: "API Offline",
      gatewayUnconfiguredNotice:
        "The AI assistant is not connected yet. You can explore example prompts below in the meantime.",
      gatewayOfflineNotice:
        "QuantAI API is not reachable right now. Start the API to stream responses from DevLab AI Studio Gateway.",
      starterPrompts: [
        "Summarize today's NIFTY 50 trend and key support/resistance levels.",
        "Explain Delta, Gamma, Theta, and Vega for an ATM NIFTY weekly call.",
        "How does STOP_FIRST affect backtest win rate and drawdown?",
        "What does current data freshness tell me before acting on a setup?",
      ],
    },
  },
  profile: {
    title: "Profile & Preferences",
    subtitle:
      "Manage your account, appearance theme, and default market research preferences.",
    accountHeading: "Account",
    signedInBadge: "Signed In",
    signOutLabel: "Sign out",
    appearanceHeading: "Appearance",
    appearanceLabel: "Theme",
    appearanceDescription:
      "Choose how QuantAI looks on this device. Your preference is saved automatically.",
    lightModeLabel: "Light",
    darkModeLabel: "Dark",
    preferencesHeading: "Preferences",
    currencyLabel: "Currency",
    currencyOptions: {
      INR: "INR (₹)",
      USD: "USD ($)",
    },
    exchangeLabel: "Default Exchange",
    exchangeOptions: {
      NSE: "NSE",
      BSE: "BSE",
    },
    horizonLabel: "Default Call Horizon",
    horizonOptions: {
      INTRADAY: "Intraday",
      SWING: "Swing",
      POSITIONAL: "Positional",
      LONG_TERM: "Long-Term",
    },
    instrumentLabel: "Default Instrument",
    instrumentOptions: {
      EQUITY: "Equity",
      FUTURES: "Futures",
      OPTIONS_CHAIN: "Options Chain",
    },
    timezoneLabel: "Timezone",
    timezoneValue: "IST (Asia/Kolkata)",
    saveLabel: "Save Preferences",
    savedMessage: "Preferences saved on this device.",
    sidebarLabel: "Account",
    sidebarSub: "Profile & Theme",
  },
  liveStatus: {
    apiOffline: "API Offline",
    providerNotConnected: "No Feed Connected",
    connected: "Connected",
  },
  footer: {
    disclaimer:
      "Research and paper-tracking only. No broker linking or automated order execution.",
  },
} as const;
