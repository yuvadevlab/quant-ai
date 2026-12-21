import { AppRoute, ConfigNamespace, DataFreshness } from "@quant-ai/shared-types";

export const UI_COPY = {
  brand: {
    name: "QuantAI",
    tagline: "Indian Market Intelligence",
    researchBadge: "Personal Research",
  },
  nav: [
    { route: AppRoute.HOME, label: "Overview" },
    { route: AppRoute.INTELLIGENCE, label: "Intelligence" },
    { route: AppRoute.OPTIONS, label: "Options" },
    { route: AppRoute.NEWS, label: "News" },
    { route: AppRoute.RESEARCH, label: "Research" },
    { route: AppRoute.CALLS, label: "Calls" },
    { route: AppRoute.TRACKER, label: "Tracker" },
    { route: AppRoute.PERFORMANCE, label: "Performance" },
    { route: AppRoute.STRATEGY_LAB, label: "Strategy Lab" },
    { route: AppRoute.ASSISTANT, label: "Assistant" },
    { route: AppRoute.CONFIG, label: "Config" },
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
  overview: {
    title: "Market Overview",
    subtitle:
      "Clean greenfield foundation on the Nordic slate-sapphire QuantAI theme. Prices remain explicitly unavailable until a licensed provider adapter is connected.",
    indicesHeading: "Benchmark Indices",
    statusHeading: "System Readiness",
    freshnessLabel: "Data Status",
    providerNotice:
      "No market-data feed connected. Zero synthetic or fabricated prices are rendered.",
    emptyValue: "—",
    cards: {
      webTitle: "Web Workstation",
      webMeta: "Next.js 15 · Port 3003",
      apiTitle: "Core API & MCP",
      apiMeta: "NestJS 11 · Port 4003",
      engineTitle: "Quant Engine",
      engineMeta: "FastAPI / Python · Port 8003",
      aiTitle: "AI Gateway",
      aiMeta: "DevLab AI Studio · Port 8002",
    },
  },
  config: {
    title: "Configuration Console",
    subtitle:
      "Read-only view of versioned runtime configuration baselines. Changes create immutable snapshots once DATABASE_URL is connected.",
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
    intelligence: {
      title: "Market Intelligence",
      subtitle:
        "Intraday, swing, positional, and long-term structure scans powered by causal pivot confirmation.",
      emptyTitle: "Awaiting Market Data Feed",
      emptyDescription:
        "Connect an Upstox, FYERS, or DhanHQ adapter to run BOS, CHoCH, FVG, and sector rotation scans.",
    },
    options: {
      title: "Options Intelligence",
      subtitle:
        "Option-chain analytics, PCR, Max Pain, ATM straddle, expected move, and Black-76 Greeks.",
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
        errorInvalid: "Enter positive numeric values for forward, strike, and days to expiry.",
        errorMissingVol: "Provide either Implied Volatility or Market Price.",
        errorRequest: "Unable to reach QuantAI API or quant-engine.",
      },
    },
    news: {
      title: "News Intelligence",
      subtitle:
        "Corporate announcements, results, orders, regulatory updates, and deduplicated sector headlines.",
      emptyTitle: "No News Ingested",
      emptyDescription:
        "Configure approved RSS or filing feeds in Configuration Console to begin SSRF-safe ingestion.",
    },
    research: {
      title: "Stock Research",
      subtitle:
        "Fundamentals, quarterly financials, valuation ratios, peer comparisons, and technical context.",
      emptyTitle: "Select an Instrument",
      emptyDescription:
        "No instrument fundamentals have been cached yet. Zero synthetic financials are displayed.",
    },
    calls: {
      title: "Trading Calls",
      subtitle:
        "Evidence-backed research calls across intraday, swing, positional, and long-term horizons.",
      emptyTitle: "No Published Calls",
      emptyDescription:
        "Calls are only published when a validated strategy and fresh data snapshot qualify.",
    },
    tracker: {
      title: "Prediction Tracker",
      subtitle:
        "Immutable publication records with append-only trigger, target, stop-loss, and expiry events.",
      emptyTitle: "Ledger Is Empty",
      emptyDescription:
        "Every future call is recorded permanently with its exact configuration and data snapshot IDs.",
    },
    performance: {
      title: "Performance Analytics",
      subtitle:
        "Opportunity-level metrics separated cleanly from simulated trade-level execution metrics.",
      emptyTitle: "Insufficient Closed Trades",
      emptyDescription:
        "Win rate, profit factor, average R, and drawdown appear only after real predictions close.",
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
        "Evidence synthesis and market explanations routed through DevLab AI Studio Gateway (:8002).",
      emptyTitle: "Connect AI Studio Gateway",
      emptyDescription:
        "Configure AI_STUDIO_APP_KEY to stream conversations using deterministic read-only MCP tools.",
    },
  },
  footer: {
    disclaimer:
      "Research and paper-tracking only. No broker linking or automated order execution.",
  },
} as const;
