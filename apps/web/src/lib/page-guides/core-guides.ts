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
    "Your single screen for Indian market pulse, price history, urgent expiry/risk alerts, and open index option setups.",
  items: [
    {
      term: "NIFTY 50, BANKNIFTY & SENSEX",
      tag: "Market Pulse",
      explanation:
        "Benchmark baskets tracking India's largest companies and banks. Green (+) means up from yesterday's close; red (−) means down.",
      example: "NIFTY down −1.2% usually signals broad selling pressure across large-cap stocks.",
    },
    {
      term: "INDIA VIX (Fear Gauge)",
      tag: "Volatility",
      explanation: `Expected 30-day market swing in percent. Below ${VIX_REGIME_THRESHOLDS.calmMax} is calm (smaller moves), ${VIX_REGIME_THRESHOLDS.calmMax}–${VIX_REGIME_THRESHOLDS.normalMax} is normal, and above ${VIX_REGIME_THRESHOLDS.normalMax} means sharp swings where option premiums become expensive.`,
      example: `VIX 13.8 = Calm Regime; sudden spikes above ${VIX_REGIME_THRESHOLDS.normalMax} require tighter position sizing.`,
    },
    {
      term: "Index Price Chart (Ranges & Intervals)",
      tag: "Price Action",
      explanation:
        "Use bottom-right tabs (1D–ALL) to choose the total lookback window and the top-right dropdown (1m–1D) to pick candle spacing. Hover anywhere for exact price and IST timestamp.",
    },
    {
      term: "Attention Needed Strip",
      tag: "Action Alerts",
      explanation:
        "Appears only when an open call triggers a Critical or Warning reminder (for example, expiring today, high theta decay, or nearing stop-loss). Quiet when all positions are healthy.",
    },
    {
      term: "Data Status & Market Session Clock",
      tag: "Honesty Badge",
      explanation:
        "Top-left shows the live IST session (Pre-Open / Open / Closed). Top-right rotates the soonest weekly expiry and shows true quote freshness — QuantAI never disguises old data as live.",
    },
  ],
};

export const PREDICTIONS_GUIDE: PageGuideContent = {
  title: "Understanding Predictions & Live Tracking",
  description:
    "Complete guide to contract names, weekly vs monthly expiries, BUY/SELL badges, Setup Score, reminders, and live tracking.",
  items: [
    {
      term: "Contract Name & Expiry Label (W vs Monthly)",
      tag: "Contract Format",
      explanation:
        "Top line uses standard option-chain terminal notation so you can search fast. Subline spells out the exact expiry date, weekday, and whether it is a Weekly ('W') or Monthly contract.",
      example:
        "NIFTY 22nd W DEC 25450 CE = Weekly expiry Tue 22 Dec 2026, Strike 25,450, Call (CE). Monthly expiries drop 'W' (e.g., NIFTY DEC 25450 CE).",
    },
    {
      term: "Which Expiry Does the Scanner Pick?",
      tag: "Expiry Rules",
      explanation:
        "NIFTY & BANKNIFTY pick the nearest upcoming Tuesday expiry; SENSEX picks the nearest upcoming Thursday expiry (always at least 1 day away).",
    },
    {
      term: "BUY CALL (CE) vs BUY PUT (PE)",
      tag: "Side Badge",
      explanation:
        "BUY CALL (CE) profits when the index goes UP. BUY PUT (PE) profits when the index goes DOWN. SELL variants collect premium when price stays away from the strike (higher margin & risk).",
    },
    {
      term: "Entry, Stop-Loss, Targets & Move (%)",
      tag: "Trade Plan",
      explanation:
        "Entry is the trigger premium. Stop-Loss (−25%) caps downside. Target 1 (+50%) and Target 2 (+80%) give a 2:1 reward-to-risk ratio. Move % shows live progress: Green = profit direction, Red = loss direction.",
      example: "Entry ₹180.00 → Current ₹198.00 = +10.00% (green).",
    },
    {
      term: "Expiry & Risk Reminders (Row Pills)",
      tag: "Quick React",
      explanation: `Exit Today · Expiry = 0 DTE after 14:00 IST (fast decay before 15:30 close). High Theta = <${REMINDER_THRESHOLDS.highThetaDays} DTE and flat. Near Stop-Loss = within ${NEAR_SL_PCT}% of SL. Book Partial = ${BOOK_PARTIAL_PCT}%+ of Target 1 reached.`,
    },
    {
      term: "Auto-Refresh & Call Lifecycle",
      tag: "Immutable Ledger",
      explanation:
        "During IST market hours (09:15–15:30 Mon–Fri), ESTIMATED rows re-price every 5 minutes using delayed spot, India VIX, and remaining time to expiry. Status moves permanently: PUBLISHED → TRIGGERED → TARGET_HIT / STOP_HIT.",
    },
  ],
};

export const PREDICTION_DETAIL_GUIDE: PageGuideContent = {
  title: "Reading a Prediction Detail Report",
  description:
    "How to use the reminder banner, breakeven, Setup Score, SL–Target progress bar, and manual exact LTP updates.",
  items: [
    {
      term: "Action Reminder Banner",
      tag: "Urgency",
      explanation:
        "Highlights the single most important risk action right now (e.g., Exit Today on expiry afternoon with countdown to 15:30 IST, Near Stop-Loss, or Book Partial near Target 1).",
    },
    {
      term: "Setup Score (0–100)",
      tag: "Conviction",
      explanation: `Deterministic score combining trend qualification, live move vs entry, remaining days to expiry (theta cushion), and pricing basis. ${SetupScoreTier.STRONG} (${SETUP_SCORE_THRESHOLDS.strongMin}–${SETUP_SCORE_THRESHOLDS.max}), ${SetupScoreTier.MODERATE} (${SETUP_SCORE_THRESHOLDS.moderateMin}–${SETUP_SCORE_THRESHOLDS.strongMin - 1}), ${SetupScoreTier.WEAKENING} (<${SETUP_SCORE_THRESHOLDS.moderateMin}). It is NOT a guaranteed win percentage.`,
    },
    {
      term: "Breakeven (at Expiry)",
      tag: "Key Level",
      explanation:
        "Index price where the option finishes at zero profit/loss on expiry day: Strike + Entry for CE (Call), Strike − Entry for PE (Put).",
      example: "NIFTY 25300 CE bought at ₹180 needs NIFTY above 25,480 at expiry to break even.",
    },
    {
      term: "Risk–Reward Progress Bar",
      tag: "Visual Check",
      explanation:
        "Shows where the current price sits between Stop-Loss (left edge) and Target 1 (right edge). The vertical tick marks Entry so you can react in half a second.",
    },
    {
      term: "ESTIMATED (Black-76) vs LIVE (Exact LTP)",
      tag: "Pricing Basis",
      explanation:
        "ESTIMATED uses delayed spot, VIX, and time to expiry. When you enter the exact terminal LTP below, the row upgrades to LIVE and automatic Black-76 refreshes will never overwrite it.",
    },
    {
      term: "Linked Evidence & Resources",
      tag: "Event Risk",
      explanation:
        "Crawled headlines and official RBI/SEBI updates matched to this index appear below so you can spot macro event risk before acting.",
    },
  ],
};

export const ANALYTICS_GUIDE: PageGuideContent = {
  title: "How to Read Accuracy & Analytics",
  description:
    "QuantAI separates idea-level opportunity metrics from actual triggered trade outcomes so performance stays honest.",
  items: [
    {
      term: "Published vs Triggered Calls",
      tag: "Opportunity Metrics",
      explanation:
        "Published = every call ever logged. Triggered = calls that actually started moving away from entry. Missed Entry Rate = calls that expired without triggering.",
    },
    {
      term: "Win Ratio / Accuracy",
      tag: "Hit Rate",
      explanation:
        "Percentage of closed trades that finished profitable. A 40% win rate can still make money when winners average 2×–3× larger than losers.",
    },
    {
      term: "Average R & Profit Factor",
      tag: "Edge Quality",
      explanation:
        "1R is your initial risk per trade (Entry − Stop-Loss). Green (+) Avg R means positive expectancy; Red (−) means losing expectancy. Profit Factor = gross wins ÷ gross losses (>1.5 is healthy).",
      example: "Risk ₹1,000 and make ₹2,000 = +2.0R. Stopping out at full SL = −1.0R.",
    },
    {
      term: "Max Drawdown (R)",
      tag: "Worst Dip",
      explanation:
        "Largest peak-to-trough losing streak measured in R units — always shown in red when above 0 so you understand real downside risk.",
    },
  ],
};

export const OPTIONS_GUIDE: PageGuideContent = {
  title: "Options & Greeks Made Simple",
  description: "How to use the Black-76 calculator, pick inputs, and read Greeks in plain English.",
  items: [
    {
      term: "How to Use This Calculator",
      tag: "Step by Step",
      explanation:
        "Pick CE (Call) or PE (Put), enter Forward Price, Strike Price, Days to Expiry, and Risk-Free Rate. Enter Implied Volatility (%) for theoretical price + Greeks, OR enter Market Price to solve the market's real IV.",
      example:
        "Leave Market Price blank to test 'what if VIX drops 2%?' — fill it to check if a live option looks overpriced.",
    },
    {
      term: "CE (Call) & PE (Put)",
      tag: "Option Side",
      explanation:
        "Calls gain value when the index moves UP; Puts gain value when the index moves DOWN.",
    },
    {
      term: "Implied Volatility (IV %)",
      tag: "Expected Swing",
      explanation:
        "How big a move the market expects before expiry. Higher IV inflates both Call and Put premiums (even if price doesn't move).",
    },
    {
      term: "Delta / Gamma / Theta / Vega",
      tag: "The Greeks",
      explanation:
        "Delta = ₹ change per ₹1 index move. Gamma = how fast Delta speeds up. Theta = ₹ lost per day to time decay (hurts buyers!). Vega = ₹ move per 1% IV change.",
      example:
        "Call Delta 0.50 gains ~₹5 if NIFTY rises 10 points; Theta −12 loses ~₹12/day if flat.",
    },
  ],
};

export const STRATEGY_LAB_GUIDE: PageGuideContent = {
  title: "How to Use Strategy Lab",
  description:
    "Test strategy ideas net of realistic Indian statutory charges using conservative fill assumptions.",
  items: [
    {
      term: "How to Run a Backtest",
      tag: "Step by Step",
      explanation:
        "1) Choose Intraday (MIS) or Delivery (CNC). 2) Enter Notional (INR). 3) Paste OHLC Bars & Signals JSON. 4) Click Run Backtest to inspect Net R, Win Rate, Drawdown, and individual trade rows.",
    },
    {
      term: "STOP_FIRST & Gap-Through-Stop",
      tag: "Conservative Fills",
      explanation:
        "If one candle touches both stop-loss and target, QuantAI assumes the stop hit first (worst case). Gaps beyond stop-loss fill at the worse open price.",
    },
    {
      term: "Reading R Colors in Trades",
      tag: "Metrics",
      explanation:
        "Green (+) Net R means a winning trade after costs; Red (−) means a loss after costs. Always evaluate Drawdown alongside Total R.",
    },
  ],
};
