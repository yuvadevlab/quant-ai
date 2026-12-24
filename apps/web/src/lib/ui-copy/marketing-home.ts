/**
 * @file apps/web/src/lib/ui-copy/marketing-home.ts
 * @description Centralized homepage copy for QuantAI's public research product overview.
 */

import { PublicRoute } from "@quant-ai/shared-types";

export const MARKETING_HOME_COPY = {
  nav: [
    { route: PublicRoute.WELCOME, label: "Overview" },
    { route: PublicRoute.FEATURES, label: "Features" },
    { route: PublicRoute.OPTIONS_GUIDE, label: "Options & Math" },
    { route: PublicRoute.ARCHITECTURE, label: "Architecture" },
    { route: PublicRoute.ABOUT, label: "About" },
  ],
  ctaPrimary: "Open workspace",
  ctaSecondary: "Explore features",
  ctaOptionsGuide: "Learn options math",
  highlightsHeading: {
    eyebrow: "THE WORKSPACE",
    title: "Research tools with visible boundaries.",
  },
  hero: {
    badge: "INDIAN MARKETS · TRANSPARENT RESEARCH",
    title: "See the setup. Understand the assumptions. Track what followed.",
    subtitle:
      "A calm research workspace for Indian market context, options math, public news, and prediction tracking—with delayed, modeled, stale, and unavailable data clearly distinguished.",
    note: "Personal research and education only. No broker connection or order execution.",
    snapshotEyebrow: "Illustrative workflow · not live quotes",
    snapshotTitle: "Every result has context",
    snapshotFreshnessLabel: "Example · delayed",
    snapshotSteps: [
      {
        title: "Market context",
        description: "Benchmark quotes carry their source and freshness.",
        icon: "market",
      },
      {
        title: "Model assumptions",
        description: "Theoretical option values stay labeled as estimates.",
        icon: "model",
      },
      {
        title: "Reviewable record",
        description: "Published setups retain their thesis and lifecycle.",
        icon: "ledger",
      },
    ],
    snapshotNotice:
      "If a source is unavailable, QuantAI explains the state instead of filling the gap with a made-up quote.",
  },
  trustPoints: [
    {
      icon: "freshness",
      title: "Freshness is visible",
      description: "Delayed, stale, modeled, and unavailable values are not presented as live.",
    },
    {
      icon: "math",
      title: "Math stays inspectable",
      description: "Option calculations and backtests use explicit inputs and assumptions.",
    },
    {
      icon: "research",
      title: "Research, not execution",
      description: "QuantAI does not link brokerage accounts or place trades.",
    },
  ],
  howItWorks: {
    eyebrow: "A practical workflow",
    heading: "Move from context to review—not from signal to autopilot.",
    subtitle:
      "Use each screen to ask a better question, inspect the evidence, and understand what the numbers do and do not represent.",
    steps: [
      {
        num: "01",
        title: "Orient",
        description: "Read index context, session state, and freshness before interpreting a move.",
      },
      {
        num: "02",
        title: "Investigate",
        description: "Review public-source news, market structure, and the research watchlist.",
      },
      {
        num: "03",
        title: "Inspect",
        description: "Check option-model inputs, setup levels, risk, and invalidation conditions.",
      },
      {
        num: "04",
        title: "Review",
        description: "Follow prediction lifecycle events and separate opportunities from outcomes.",
      },
    ],
  },
  highlights: [
    {
      icon: "market",
      title: "Market context with provenance",
      description:
        "Review NIFTY 50, BANKNIFTY, SENSEX, and India VIX with explicit provider and freshness status.",
    },
    {
      icon: "ledger",
      title: "A prediction ledger you can inspect",
      description:
        "Open a setup to review its entry, stop, targets, reasoning, invalidation, and lifecycle history.",
    },
    {
      icon: "options",
      title: "Options math—not exchange prints",
      description:
        "Explore Black-76 prices and Greeks while unsupported exchange fields remain unavailable.",
    },
    {
      icon: "news",
      title: "Public news with source context",
      description:
        "Browse indexed public stories by symbol, sector, or macro category and inspect crawl health.",
    },
    {
      icon: "analytics",
      title: "Performance with honest denominators",
      description:
        "See published opportunities separately from closed simulated outcomes and risk metrics.",
    },
    {
      icon: "assistant",
      title: "AI explanations through DevLab",
      description:
        "Ask for plain-language research context through DevLab AI Studio; deterministic services own the math.",
    },
  ],
  boundaries: {
    eyebrow: "Clear boundaries",
    heading: "Built for understanding—not for placing a trade.",
    body: "QuantAI is a personal research and educational application. Its pages are not personalized investment recommendations, and its models do not turn delayed inputs into verified exchange quotes.",
    includedTitle: "What it helps you do",
    included: [
      "Explore market context and public information.",
      "Compare model assumptions and risk levels.",
      "Track published research and simulated outcomes.",
    ],
    excludedTitle: "What it does not do",
    excluded: [
      "Connect brokerage accounts or execute orders.",
      "Hold funds, deposits, withdrawals, or custody.",
      "Replace advice from a SEBI-registered professional.",
    ],
  },
  freshnessBanner: {
    heading: "A missing feed is a status—not an invitation to guess.",
    body: "QuantAI keeps source freshness and modeled values distinct. When data is delayed, stale, estimated, or unavailable, the interface should say so.",
  },
  faq: {
    heading: "Questions worth asking",
    items: [
      {
        q: "Are index prices real-time?",
        a: "The connected public benchmark source is delayed. QuantAI labels freshness and does not present delayed quotes as live exchange data.",
      },
      {
        q: "Are option-chain values exchange prices?",
        a: "No. The built-in chain is modeled with Black-76 from available underlying context. OI, volume, and bid/ask require an authorized exchange feed and remain unavailable otherwise.",
      },
      {
        q: "Can QuantAI place trades or connect my broker?",
        a: "No. QuantAI is a research workstation with no broker linking, order execution, deposits, withdrawals, or custody.",
      },
      {
        q: "What happens when a service or feed is down?",
        a: "The page reports the unavailable service or data source and avoids replacing missing values with fabricated market data.",
      },
      {
        q: "Is the AI responsible for the calculations?",
        a: "AI responses are routed through DevLab AI Studio Gateway. QuantAI's deterministic compute services produce quantitative calculations; AI explanations are not verified prices or investment advice.",
      },
    ],
  },
  closing: {
    heading: "Start with context. Keep the assumptions in view.",
    body: "Explore the workflow, then open the workspace when you are ready to research.",
  },
} as const;
