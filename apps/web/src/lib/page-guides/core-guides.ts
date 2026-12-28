/**
 * @file apps/web/src/lib/page-guides/core-guides.ts
 * @description Plain-English guides written for beginners, intermediate traders, and experienced F&O users.
 */

import {
  REMINDER_THRESHOLDS,
  SETUP_SCORE_THRESHOLDS,
  SetupScoreTier,
  VIX_REGIME_THRESHOLDS,
} from "@quant-ai/shared-types";
import type { PageGuideContent } from "./types";

const NEAR_SL_PCT = Math.round(REMINDER_THRESHOLDS.nearStopLossFraction * 100);
const BOOK_PARTIAL_PCT = Math.round(REMINDER_THRESHOLDS.bookPartialFraction * 100);

export const LIVE_ANALYSIS_GUIDE: PageGuideContent = {
  title: "How to Read Live Analysis",
  description:
    "A plain-language tour of the market overview, charts, alerts, and data-quality labels on this page.",
  items: [
    {
      term: "NIFTY 50, BANKNIFTY & SENSEX",
      tag: "Market Pulse",
      explanation:
        "NIFTY 50 and SENSEX track broad groups of Indian companies; BANKNIFTY focuses on banks. The daily change compares the index with its previous close.",
      example:
        "A −1% change means the index is down about 1% from the previous close; it does not mean every stock fell 1%.",
    },
    {
      term: "INDIA VIX (Fear Gauge)",
      tag: "Volatility",
      explanation: `India VIX is an options-derived estimate of expected NIFTY volatility over the next 30 days. Higher readings mean larger moves are being priced in, not that the market must fall.`,
      detail: `Calm, Normal, and Elevated use QuantAI display bands (${VIX_REGIME_THRESHOLDS.calmMax} and ${VIX_REGIME_THRESHOLDS.normalMax}); they are not exchange standards.`,
      example:
        "A rising VIX can make option premiums more sensitive even when the index has barely moved.",
    },
    {
      term: "Index Price Chart (Ranges & Intervals)",
      tag: "Price Action",
      explanation:
        "Choose a range to change how much history is shown, then choose an interval to change the spacing between candles. Hover over the chart for a point's price and time.",
      detail:
        "Range is the lookback window; interval is the sampling period. They are different controls and can change the chart's shape.",
    },
    {
      term: "Attention Needed Strip",
      tag: "Action Alerts",
      explanation:
        "Highlights an open call when a configured reminder condition is met, such as nearing expiry or a stop level. No alert does not mean a position is risk-free.",
      detail:
        "Alerts are deterministic checks against stored call data and thresholds; they are not personalized advice or instructions to trade.",
    },
    {
      term: "Data Status & Market Session Clock",
      tag: "Honesty Badge",
      explanation:
        "The session clock uses India time. Freshness labels tell you whether data is live, delayed, stale, estimated, or unavailable; check them before interpreting a value.",
      detail:
        "A missing value is shown as — and explained separately. A freshness badge describes the feed state, not the quality or direction of a setup.",
    },
  ],
};

export const PREDICTIONS_GUIDE: PageGuideContent = {
  title: "Understanding Predictions & Live Tracking",
  description:
    "Learn what each contract label and price level means, how reminders are triggered, and what the displayed status can—and cannot—tell you.",
  items: [
    {
      term: "Contract Name & Expiry Label (W vs Monthly)",
      tag: "Contract Format",
      explanation:
        "A contract identifies the index, expiry, strike price, and option type. CE means Call, PE means Put; the page also spells out the expiry date so you can verify the contract.",
      example:
        "NIFTY 25,450 CE is a NIFTY Call with a 25,450 strike. Use the displayed expiry date; exchange calendars can change.",
    },
    {
      term: "Expiry Date & Days to Expiry",
      tag: "Contract Timing",
      explanation:
        "Expiry is the contract's final date. Days to expiry (DTE) is a time-to-expiry indicator, not a guarantee that the option will keep its value until then.",
      detail:
        "Always verify the contract's displayed date against the exchange contract specification; expiry schedules may change.",
    },
    {
      term: "Generated at (IST)",
      tag: "Prediction Timing",
      explanation:
        "Shows when the call was published to the prediction tracker in India Standard Time. It is separate from the timestamp and freshness of the market data used for pricing.",
    },
    {
      term: "BUY CALL (CE) vs BUY PUT (PE)",
      tag: "Side Badge",
      explanation:
        "A Call generally gains value when its underlying rises; a Put generally gains value when it falls. Both can lose value from time decay or changing volatility, even if the direction is right.",
      detail:
        "Option value also depends on strike, time to expiry, volatility, and rates. QuantAI does not place or execute orders.",
    },
    {
      term: "Entry, Stop-Loss, Targets & Move (%)",
      tag: "Trade Plan",
      explanation:
        "Entry is the reference premium; stop-loss and targets are scenario levels. Move % compares the current displayed premium with entry—check the pricing basis before treating it as a market quote.",
      detail:
        "Levels are model or research values, not exchange orders. Gaps, spread, and execution costs can make actual results differ.",
      example: "Entry ₹180 and displayed premium ₹198 gives a +10% move from entry, before costs.",
    },
    {
      term: "Expiry & Risk Reminders (Row Pills)",
      tag: "Quick React",
      explanation: `Reminders flag conditions such as expiry day, short time remaining, proximity to stop-loss, or progress toward Target 1. They summarize a rule; they do not tell you what action to take.`,
      detail: `Current rules use configured thresholds, including ${REMINDER_THRESHOLDS.highThetaDays} DTE, ${NEAR_SL_PCT}% from stop-loss, and ${BOOK_PARTIAL_PCT}% of Target 1.`,
    },
    {
      term: "Auto-Refresh & Call Lifecycle",
      tag: "Immutable Ledger",
      explanation:
        "The lifecycle records whether a call is published, triggered, or closed by a target, stop, or expiry. The record is research history—not a broker order or proof of a fill.",
      detail:
        "Estimated values depend on available market inputs and model assumptions; verify freshness and pricing basis on each row.",
    },
  ],
};

export const PREDICTION_DETAIL_GUIDE: PageGuideContent = {
  title: "Reading a Prediction Detail Report",
  description:
    "Understand the report's risk levels, score, price basis, and evidence before drawing conclusions from a prediction.",
  items: [
    {
      term: "Action Reminder Banner",
      tag: "Urgency",
      explanation:
        "Summarizes a rule-based condition that may deserve review, such as limited time to expiry or proximity to a stop level. It is not a command to buy, sell, or hold.",
    },
    {
      term: "Setup Score (0–100)",
      tag: "Conviction",
      explanation: `A rule-based snapshot from 0 to 100—not the chance of winning. The labels are ${SetupScoreTier.STRONG}, ${SetupScoreTier.MODERATE}, and ${SetupScoreTier.WEAKENING}.`,
      detail:
        "Active scores use move from entry, days to expiry, and data freshness; terminal outcomes apply fixed scores. Thresholds are app rules, not probabilities.",
      example: `${SetupScoreTier.STRONG} starts at ${SETUP_SCORE_THRESHOLDS.strongMin}; a higher score does not guarantee a profitable outcome.`,
    },
    {
      term: "Breakeven (at Expiry)",
      tag: "Key Level",
      explanation:
        "The underlying price where a bought option's expiry payoff equals its premium cost: strike plus premium for a Call, or strike minus premium for a Put.",
      detail:
        "This simple breakeven excludes fees and assumes the option is held to expiry; it is not the breakeven for an early exit.",
      example:
        "A 25,300 Call bought for ₹180 has a simple expiry breakeven of 25,480, before costs.",
    },
    {
      term: "Risk–Reward Progress Bar",
      tag: "Visual Check",
      explanation:
        "Shows the displayed premium relative to the entry, stop-loss, and first target. Read the numeric levels too; the visual is a summary, not a prediction.",
    },
    {
      term: "ESTIMATED (Black-76) vs LIVE (Exact LTP)",
      tag: "Pricing Basis",
      explanation:
        "Estimated is a model value. Exact LTP is a price you manually observe and enter; it is not automatically verified against an exchange feed.",
      detail:
        "A manual observation records a user-provided input. Check its timestamp and source before comparing it with a later quote.",
    },
    {
      term: "Linked Evidence & Resources",
      tag: "Event Risk",
      explanation:
        "Related headlines and regulatory updates provide context. A matching story does not prove that it caused a price move or validates a prediction.",
    },
  ],
};

export const ANALYTICS_GUIDE: PageGuideContent = {
  title: "How to Read Accuracy & Analytics",
  description:
    "Learn what each performance metric counts, how results are normalized, and why historical results are not forecasts.",
  items: [
    {
      term: "Published vs Triggered Calls",
      tag: "Opportunity Metrics",
      explanation:
        "Published counts recorded calls; Triggered counts calls whose entry condition was reached. Missed Entry Rate tracks calls that ended without triggering, using the page's displayed denominator.",
      detail:
        "These are opportunity counts, not completed trades or evidence that an order could have been filled.",
    },
    {
      term: "Win Ratio / Accuracy",
      tag: "Hit Rate",
      explanation:
        "The share of closed trades recorded as profitable. It describes this history only; it is not the probability that the next call will win.",
      example: "4 profitable trades out of 10 closed trades is a 40% historical win ratio.",
    },
    {
      term: "Average R & Profit Factor",
      tag: "Edge Quality",
      explanation:
        "R expresses a result in units of planned initial risk. Profit Factor compares total winning amount with total losing amount; values above 1 mean wins exceeded losses in this sample.",
      detail:
        "Average R is the mean of per-trade R results. Always check the sample size, costs, and drawdown; neither metric predicts future returns.",
      example: "If planned risk is ₹1,000, a ₹2,000 gain is +2R and a ₹1,000 loss is −1R.",
    },
    {
      term: "Max Drawdown (R)",
      tag: "Worst Dip",
      explanation:
        "The largest fall from a previous peak in cumulative results, measured in R. It helps show how deep a historical decline became.",
      detail:
        "Drawdown is not the same as the largest single-trade loss; review the underlying sequence and sample period.",
    },
  ],
};

export { OPTIONS_GUIDE, STRATEGY_LAB_GUIDE } from "./options-strategy-guides";
