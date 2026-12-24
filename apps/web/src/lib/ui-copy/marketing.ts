/**
 * @file apps/web/src/lib/ui-copy/marketing.ts
 * @description Centralized UI copy for QuantAI public SEO pages covering every workstation screen and architecture layer.
 */

import { PublicRoute } from "@quant-ai/shared-types";

export const MARKETING_UI_COPY = {
  nav: [
    { route: PublicRoute.WELCOME, label: "Overview" },
    { route: PublicRoute.FEATURES, label: "Features" },
    { route: PublicRoute.OPTIONS_GUIDE, label: "Options & Math" },
    { route: PublicRoute.ARCHITECTURE, label: "Architecture" },
    { route: PublicRoute.ABOUT, label: "About" },
  ],
  ctaPrimary: "Open Workstation",
  ctaSecondary: "Explore Features",
  hero: {
    badge: "Indian Market Intelligence · Educational Research",
    title: "Honest index & options research in one calm workspace.",
    subtitle:
      "Track NIFTY 50, BANKNIFTY, SENSEX, and INDIA VIX with interactive charts, an immutable predictions ledger, multi-tier risk–reward ladders, Black-76 Greeks, and conservative backtesting — always labeled with true data freshness.",
  },
  highlights: [
    {
      title: "Explicit Data Freshness",
      description:
        "Every quote carries its real status (LIVE, DELAYED, EOD, STALE, ESTIMATED, UNAVAILABLE). Delayed or modeled values are never disguised as live.",
    },
    {
      title: "Immutable Predictions Ledger",
      description:
        "Every call logs entry, stop-loss, targets, reasoning, and timestamp permanently — with Conservative, Balanced, and Aggressive SL/Target ladders.",
    },
    {
      title: "Options Lab & Black-76",
      description:
        "Sensibull-style ITM/ATM/OTM option chain with Delta, Gamma, Theta, Vega, and an interactive IV solver using Brent's method.",
    },
    {
      title: "Conservative Strategy Lab",
      description:
        "Evaluate OHLC strategies with STOP_FIRST intrabar fills, gap-through-stop fills, and realistic Indian MIS/CNC statutory cost schedules.",
    },
  ],
  howItWorks: {
    heading: "How QuantAI Works",
    subtitle: "Three calm steps from market pulse to auditable outcome review.",
    steps: [
      {
        num: "01",
        title: "Read Market Pulse",
        description:
          "Inspect NIFTY 50, BANKNIFTY, SENSEX, and INDIA VIX with delayed spot quotes, Line/Candles charts, and live IST session status.",
      },
      {
        num: "02",
        title: "Evaluate Levels & Risk",
        description:
          "Open any prediction to inspect Setup Score, breakeven, expiry countdown, curved contract movement chart, and multi-tier SL/Target ladder.",
      },
      {
        num: "03",
        title: "Review Honest Analytics",
        description:
          "Track opportunity vs closed trade metrics (Win Ratio, Average R, Profit Factor, Max Drawdown) anchored on immutable ledger records.",
      },
    ],
  },
  freshnessBanner: {
    heading: "Built on Transparency, Not Hype",
    body: "Zero fabricated prices, zero synthetic ticks, and zero hidden assumptions. QuantAI separates delayed public quotes, theoretical Black-76 models, and verified manual terminal prices cleanly.",
  },
  faq: {
    heading: "Frequently Asked Questions",
    items: [
      {
        q: "Are QuantAI index prices live or delayed?",
        a: "Zero-cost public benchmark quotes (NIFTY 50, BANKNIFTY, SENSEX, INDIA VIX) are explicitly badged DELAYED (~15 min). Manual exact-LTP updates on predictions are badged LIVE.",
      },
      {
        q: "Does QuantAI link to brokerage accounts or place orders?",
        a: "No. QuantAI is strictly a personal research and educational workstation with zero broker account linking or automated trade execution.",
      },
      {
        q: "Why does the Options Lab leave OI and Bid/Ask blank?",
        a: "Real-time exchange Open Interest and order-book depth require an authorized NSE/BSE vendor feed. QuantAI marks unsupported fields as unavailable rather than inventing numbers.",
      },
      {
        q: "Do public landing pages make background API calls?",
        a: "No. Public SEO pages render statically with zero polling or authentication overhead.",
      },
    ],
  },
  featuresPage: {
    title: "Every QuantAI Page & Feature",
    subtitle: "Complete walkthrough of all 8 screens inside the QuantAI research workstation.",
    items: [
      {
        tag: "/dashboard",
        title: "Live Analysis & Benchmark Indices",
        description:
          "Market pulse for NIFTY 50, BANKNIFTY, SENSEX, and INDIA VIX with session clock, rotating weekly expiry badge, Line & Candles (lightweight-charts) modes, 1D–ALL ranges, 1m–1D intervals, VIX regime badge, urgent risk alerts, active calls, and TradingView ↗ links.",
      },
      {
        tag: "/predictions",
        title: "Predictions Ledger & Scanner",
        description:
          "Immutable call ledger with live scan progress bar, 2-line hybrid contract labels (weekly 'W' vs monthly), explicit BUY/SELL CALL/PUT badges, Setup Score, expiry reminders, and automatic market-hours Black-76 refreshes for estimated rows.",
      },
      {
        tag: "/predictions/[id]",
        title: "Prediction Detail & Risk Ladder",
        description:
          "Full call report featuring aligned proportional SL → Entry → Target progress bar, Conservative / Balanced / Aggressive SL & Target ladder, curved Contract Price Chart with IST timestamps, locked Underlying Index Chart, exact terminal LTP override, and correlated RBI/SEBI/news evidence.",
      },
      {
        tag: "/analytics",
        title: "Analytics & Accuracy",
        description:
          "Honest separation of Opportunity Metrics (Published, Triggered, Missed Entry Rate) and Closed Trade Metrics (Win Ratio, Closed Trades, Average R, Profit Factor, Max Drawdown), plus live Open / Triggered unrealized positions.",
      },
      {
        tag: "/options",
        title: "Options Lab & Sensibull-Style Chain",
        description:
          "Color-coded ITM, ATM, and OTM strike matrix showing CE/PE Gamma, Vega, Theta, Delta, IV, theoretical price, Spot, India VIX, ATM strike, 7/14/30 DTE selector, clearly unavailable unlicensed exchange fields, and the interactive Black-76 Greeks & IV solver.",
      },
      {
        tag: "/strategy-lab",
        title: "Strategy Lab Backtester",
        description:
          "DB-backed strategy catalog and backtest runner supporting Intraday (MIS) and Delivery (CNC) Indian statutory cost schedules, conservative STOP_FIRST intrabar resolution, gap-through-stop fills, and trade-by-trade Net R metrics.",
      },
      {
        tag: "/assistant",
        title: "AI Research Assistant",
        description:
          "Viewport-locked chat workspace routed through DevLab AI Studio Gateway for plain-English explanations of trends, Greeks, expiry decay, and risk rules grounded in QuantAI's deterministic engine.",
      },
      {
        tag: "/config & /profile",
        title: "Configuration Console & Profile",
        description:
          "Manage permitted public RSS/regulatory crawl sources (Economic Times, LiveMint, RBI, SEBI) with live SSE progress tracking, review versioned defaults, switch Light/Dark themes, and configure currency/exchange/horizon preferences.",
      },
    ],
  },
  optionsGuidePage: {
    title: "Options & Quantitative Math",
    subtitle: "Deterministic models powering Options Lab, Strategy Lab, and Setup Scores.",
    items: [
      {
        tag: "Pricing",
        title: "Black-76 Option Pricing",
        description:
          "Models European index options directly from forward price, strike, time to expiry, risk-free rate, and volatility — computing theoretical call/put premiums without fabricating exchange prints.",
      },
      {
        tag: "Volatility",
        title: "Brent IV Solver",
        description:
          "When you supply a real observed option LTP, QuantAI numerically inverts Black-76 using Brent's root-finding method to solve implied volatility cleanly.",
      },
      {
        tag: "Greeks",
        title: "Delta, Gamma, Theta & Vega",
        description:
          "Delta tracks sensitivity to a 1-point index move; Gamma tracks Delta's acceleration; Theta measures daily time decay; Vega measures sensitivity per 1% IV change.",
      },
      {
        tag: "Risk Rules",
        title: "Conservative Backtesting & Ladders",
        description:
          "STOP_FIRST assumes stops execute before targets on ambiguous candles. Gap-through-stop exits fill at the worse bar open. Multi-tier SL/Target ladders (-15%/-25%/-35% and +30%/+50%/+80%) let readers compare risk profiles cleanly.",
      },
    ],
  },
  architecturePage: {
    title: "System Architecture",
    subtitle: "Clean separation across NestJS API, Python quant engine, PostgreSQL, and Next.js.",
    items: [
      {
        tag: "API Layer",
        title: "Hybrid Market-Data Engine",
        description:
          "Priority-ordered provider adapters with 15-second TTL caching, retry backoff, per-provider circuit breakers (CLOSED / OPEN / HALF_OPEN), stale-cache failover, and live health monitoring via /api/v1/market/providers.",
      },
      {
        tag: "Compute",
        title: "FastAPI Quant Engine (:8003)",
        description:
          "Deterministic Python engine handling EMA/ATR indicators, market structure detection (BOS/CHoCH/FVG), Black-76 Greeks/IV, option-chain summaries (PCR, Max Pain, ATM Straddle), backtesting, and local JSON fixture normalization.",
      },
      {
        tag: "Persistence",
        title: "PostgreSQL & Immutable Ledger",
        description:
          "Prisma schema tracking instruments, versioned configs, strategy definitions, crawl jobs, data snapshots, immutable predictions, append-only price events, and simulated trades — initialized with manual non-destructive SQL scripts.",
      },
      {
        tag: "Ecosystem",
        title: "Yuva DevLab Shared Standards",
        description:
          "Single sign-on via DevLab Portal (RS256 JWKS), centralized LLM routing via DevLab AI Studio Gateway, shared @yuva-devlab design tokens, semantic CSS cascade layers, zero hardcoded UI copy, and strict 250-line ESLint limits.",
      },
    ],
  },
  aboutPage: {
    title: "About QuantAI",
    subtitle:
      "A Yuva DevLab personal research and engineering project for Indian market analytics.",
    sections: [
      {
        heading: "Our Mission",
        body: "Most retail analytics dashboards hide data delays, invent missing prices, or blur theoretical estimates with real exchange prints. QuantAI demonstrates a calm, auditable alternative built on clear provenance and deterministic math.",
      },
      {
        heading: "Part of the Yuva DevLab Ecosystem",
        body: "QuantAI integrates DevLab Portal single sign-on (RS256 JWKS), DevLab AI Studio Gateway for centralized LLM routing, and the shared @yuva-devlab design token system.",
      },
      {
        heading: "Educational Purpose Only",
        body: "QuantAI is not registered with SEBI as an Investment Adviser or Research Analyst. Content is for general information and education only, not personalized investment advice or a recommendation to buy or sell securities. Consult a SEBI-registered professional before making investment decisions.",
      },
    ],
  },
} as const;
