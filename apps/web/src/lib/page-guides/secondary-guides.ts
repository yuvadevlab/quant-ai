/**
 * @file apps/web/src/lib/page-guides/secondary-guides.ts
 * @description Plain-English guides for Assistant and Config pages.
 */

import type { PageGuideContent } from "./types";

export const ASSISTANT_GUIDE: PageGuideContent = {
  title: "Using the AI Research Assistant",
  description:
    "How to ask grounded research questions while keeping every number deterministic.",
  items: [
    {
      term: "What to Ask",
      tag: "How to Use",
      explanation:
        "Once connected, ask the assistant to summarize recent announcements, explain why a call hit stop-loss or target, compare strategy drawdowns, or walk through option Greeks for a strike.",
      example:
        "\"Summarize today's corporate filings affecting NIFTY BANK and explain current data freshness.\"",
    },
    {
      term: "DevLab AI Studio Gateway",
      tag: "Centralized AI",
      explanation:
        "All model routing, fallbacks, and usage tracking run through DevLab AI Studio Gateway. QuantAI never stores duplicate LLM keys.",
    },
    {
      term: "Deterministic Read-Only Tools (MCP)",
      tag: "No Hallucinated Math",
      explanation:
        "Prices, Greeks, freshness, and predictions are fetched via deterministic tools. The AI explains the evidence — it does not invent numbers.",
    },
  ],
};

export const CONFIG_GUIDE: PageGuideContent = {
  title: "Configuration Console Guide",
  description:
    "What each setting controls, when to change it, and why every update is versioned safely.",
  items: [
    {
      term: "How to Use This Page",
      tag: "Step by Step",
      explanation:
        "Review the active v1 baseline JSON for each namespace below. This console is currently read-only until DATABASE_URL is connected; once live, edits create a new immutable version (v2, v3, …) with instant rollback instead of overwriting history.",
    },
    {
      term: "Market Data, Refresh & News Sources",
      tag: "What to Change",
      explanation:
        "Adjust MARKET_DATA_PROVIDERS priority when switching primary quote feeds, REFRESH_AND_FRESHNESS thresholds to control when quotes become Delayed/Stale, and NEWS_SOURCES to add or disable approved HTTPS announcement feeds.",
    },
    {
      term: "Indicators, Strategy, Options & Risk",
      tag: "Why It Matters",
      explanation:
        "Tune INDICATOR_PERIODS, STRATEGY_PARAMETERS, OPTIONS_THRESHOLDS, and RISK_AND_COSTS only when testing a new methodology. Past predictions stay permanently linked to the exact snapshot version used when they were published.",
    },
    {
      term: "No Secrets or Code Execution",
      tag: "Security Rule",
      explanation:
        "API keys stay in environment/secret storage (never here), and no arbitrary JavaScript or Python can be executed from this console.",
    },
  ],
};
