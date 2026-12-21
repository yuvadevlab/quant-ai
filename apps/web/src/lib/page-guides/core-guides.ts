/**
 * @file apps/web/src/lib/page-guides/core-guides.ts
 * @description Plain-English guides for Live Analysis, Predictions, Analytics, Options, and Strategy Lab.
 */

import type { PageGuideContent } from "./types";

export const LIVE_ANALYSIS_GUIDE: PageGuideContent = {
  title: "How to Read Live Analysis",
  description:
    "Your single screen for Indian market pulse, chart structure, and supporting news/research resources.",
  items: [
    {
      term: "NIFTY 50, BANKNIFTY & SENSEX",
      tag: "Market Pulse",
      explanation:
        "Benchmark baskets tracking India's biggest companies and banks. Rising values show broad buying sentiment.",
      example: "NIFTY up +1% usually means healthy demand across large stocks.",
    },
    {
      term: "INDIA VIX",
      tag: "Fear Gauge",
      explanation:
        "Measures expected 30-day market swings. Low VIX (12–15) means calm; above 20 means sharp ups and downs.",
    },
    {
      term: "Data Status (Live / Delayed / Stale / Unavailable)",
      tag: "Honesty Badge",
      explanation:
        "Always shows true quote freshness. QuantAI never disguises old data as live or invents fake prices.",
    },
    {
      term: "News & Evidence Resources",
      tag: "Context",
      explanation:
        "Verified announcements (earnings, big orders, RBI/SEBI updates) displayed right alongside market prices.",
    },
  ],
};

export const PREDICTIONS_GUIDE: PageGuideContent = {
  title: "Understanding Predictions & Live Tracking",
  description:
    "Every call is logged immutably so you can compare what was predicted against what is happening right now.",
  items: [
    {
      term: "Suggested Entry, Stop-Loss & Targets",
      tag: "Trade Plan",
      explanation:
        "Entry is the trigger level. Stop-Loss is where the idea is wrong and exited. Targets are planned profit levels.",
    },
    {
      term: "Move From Entry (%)",
      tag: "Live Progress",
      explanation:
        "Shows how far the current price has moved in favor or against the suggested entry since the call was published.",
      example: "Entry ₹1,000, now ₹1,035 = +3.50% move in favor for a LONG call.",
    },
    {
      term: "Immutable Ledger",
      tag: "Zero Cherry-Picking",
      explanation:
        "Losing or expired calls are never deleted or edited. Every lifecycle step (Published → Triggered → Target / Stop / Expired) is permanent.",
    },
  ],
};

export const PREDICTION_DETAIL_GUIDE: PageGuideContent = {
  title: "Reading a Prediction Detail Report",
  description:
    "How to evaluate entry levels, risk boundaries, pricing basis, and linked evidence before taking action.",
  items: [
    {
      term: "Estimated Black-76 Premium vs Live LTP",
      tag: "Pricing Basis",
      explanation:
        "When marked ESTIMATED, the premium is calculated deterministically using index spot, expiry weekday, and India VIX — always confirm the exact order-book LTP before trading.",
    },
    {
      term: "Risk / Reward & Invalidation",
      tag: "Risk Control",
      explanation:
        "Every call defines a hard stop-loss and invalidation rule up front. If price closes beyond the invalidation level, the setup thesis is void.",
    },
    {
      term: "Linked Evidence & Resources",
      tag: "Context",
      explanation:
        "Crawled headlines and official regulatory updates matched to this index appear right alongside the quantitative setup so you can check event risk.",
    },
  ],
};

export const ANALYTICS_GUIDE: PageGuideContent = {
  title: "How to Read Accuracy & Analytics",
  description:
    "QuantAI separates idea-level opportunity metrics from actual triggered trade outcomes so results stay honest.",
  items: [
    {
      term: "Win Ratio / Accuracy",
      tag: "Hit Rate",
      explanation:
        "Percentage of closed triggered predictions that ended profitable after costs. A 40% win rate can still be profitable if winners beat losers by 2×–3×.",
    },
    {
      term: "Missed Entry Rate",
      tag: "Opportunity Metric",
      explanation:
        "Share of published calls whose price never reached the suggested entry level before expiring.",
    },
    {
      term: "Average R & Profit Factor",
      tag: "Edge Quality",
      explanation:
        "1R equals the initial risk per trade. Profit Factor is total gross wins divided by total gross losses (> 1.5 is generally solid).",
      example: "Risk ₹1,000 and make ₹2,000 = +2.0R.",
    },
    {
      term: "Max Drawdown (R)",
      tag: "Worst Dip",
      explanation:
        "Largest peak-to-trough losing streak measured in R units — shows how bumpy the ride can get.",
    },
  ],
};

export const OPTIONS_GUIDE: PageGuideContent = {
  title: "Options & Greeks Made Simple",
  description:
    "How to use the Black-76 calculator, what inputs to change, and plain-English meanings of each Greek.",
  items: [
    {
      term: "How to Use This Calculator",
      tag: "Step by Step",
      explanation:
        "Choose CE (Call) or PE (Put), enter Forward Price, Strike Price, Days to Expiry, and Risk-Free Rate. Either enter Implied Volatility (%) to get theoretical price + Greeks, OR enter Market Price to solve the market's implied volatility.",
      example:
        "Leave Market Price empty when testing 'what if IV drops 5%?' — fill Market Price when checking whether a live option looks expensive.",
    },
    {
      term: "CE (Call) & PE (Put)",
      tag: "Option Side",
      explanation:
        "Calls gain value when price goes UP; Puts gain value when price goes DOWN.",
    },
    {
      term: "Implied Volatility (IV %)",
      tag: "Expected Swing",
      explanation:
        "How much movement the market expects before expiry. Higher IV makes option premiums more expensive.",
    },
    {
      term: "Delta / Gamma / Theta / Vega",
      tag: "The Greeks",
      explanation:
        "Delta = ₹ move per ₹1 underlying move. Gamma = how fast Delta changes. Theta = daily time decay. Vega = price move per 1% IV change.",
      example: "Call Delta 0.50 gains ~₹5 if NIFTY rises 10 points.",
    },
  ],
};

export const STRATEGY_LAB_GUIDE: PageGuideContent = {
  title: "How to Use Strategy Lab",
  description:
    "Run net-of-cost backtests using conservative fill rules and realistic Indian statutory charges.",
  items: [
    {
      term: "How to Run a Backtest",
      tag: "Step by Step",
      explanation:
        "1) Pick Execution Mode (Intraday MIS or Delivery CNC) to apply the right tax/brokerage schedule. 2) Set Notional (INR) for position size. 3) Paste or edit the Bars & Signals JSON payload with your OHLC candles and entry/exit signals. 4) Click Run Backtest to inspect net-of-cost metrics and trade rows.",
    },
    {
      term: "STOP_FIRST & Gap-Through-Stop",
      tag: "Conservative Fills",
      explanation:
        "If a single bar hits both stop-loss and target, QuantAI assumes the stop hit first. Gaps below the stop fill at the worse open price.",
    },
    {
      term: "Intraday (MIS) vs Delivery (CNC)",
      tag: "Indian Cost Model",
      explanation:
        "Applies versioned statutory cost schedules (brokerage, STT, exchange fees, stamp duty, GST, slippage) separately for intraday and delivery equity trades.",
    },
  ],
};
