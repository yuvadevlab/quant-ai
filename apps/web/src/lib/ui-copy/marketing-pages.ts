/**
 * @file apps/web/src/lib/ui-copy/marketing-pages.ts
 * @description Centralized copy for QuantAI public feature, options, architecture, and about pages.
 */

import { AppRoute } from "@quant-ai/shared-types";

export const MARKETING_PAGES_COPY = {
  featuresPage: {
    title: "A research workflow, from market context to review",
    subtitle:
      "Explore what each QuantAI workspace page does, what data it needs, and where its limits are.",
    items: [
      {
        tag: AppRoute.HOME,
        title: "Dashboard & market pulse",
        description:
          "Review benchmark status, index context, chart history, active predictions, and a separate performance snapshot.",
      },
      {
        tag: AppRoute.MARKET_INTELLIGENCE,
        title: "Market intelligence",
        description:
          "Inspect available index context, chart history, and volatility regime; breadth remains clearly unavailable without a supporting data source.",
      },
      {
        tag: AppRoute.TRADING_CALLS,
        title: "Trading calls",
        description:
          "Filter published or triggered research setups by horizon, then open their complete prediction record.",
      },
      {
        tag: AppRoute.PREDICTIONS,
        title: "Prediction tracker",
        description:
          "Search and filter the immutable setup ledger, scan for eligible setups, and review price/lifecycle events.",
      },
      {
        tag: `${AppRoute.PREDICTIONS}/:id`,
        title: "Prediction detail",
        description:
          "Review the original thesis, entry, stop, targets, invalidation conditions, freshness, and linked evidence.",
      },
      {
        tag: AppRoute.ANALYTICS,
        title: "Performance analytics",
        description:
          "Keep opportunity counts separate from closed simulated-trade metrics; unavailable denominators are not disguised.",
      },
      {
        tag: AppRoute.OPTIONS,
        title: "Options intelligence",
        description:
          "Explore estimated Black-76 chain values and calculate option Greeks from explicit assumptions; exchange-only fields stay unavailable without a licensed feed.",
      },
      {
        tag: AppRoute.NEWS_INTELLIGENCE,
        title: "News intelligence",
        description:
          "Filter indexed public stories by symbols, sectors, or macro context and review source freshness.",
      },
      {
        tag: AppRoute.STOCK_RESEARCH,
        title: "Stock research watchlist",
        description:
          "Maintain a personal symbol list. Price, signal, and coverage details remain unavailable until a supported source exists.",
      },
      {
        tag: AppRoute.STRATEGY_LAB,
        title: "Strategy Lab",
        description:
          "Submit OHLC bars and signals to the quant engine for scenario backtesting. Results describe the submitted input, not a live strategy.",
      },
      {
        tag: AppRoute.ASSISTANT,
        title: "AI Research Assistant",
        description:
          "Ask for plain-language research explanations through DevLab AI Studio Gateway, with persisted threads when signed in.",
      },
      {
        tag: AppRoute.CONFIG,
        title: "Configuration & source health",
        description:
          "Inspect baseline configuration and public-source health, then queue a crawl and follow its progress.",
      },
    ],
  },
  optionsGuidePage: {
    title: "Options math, with assumptions in the open",
    subtitle:
      "A beginner-to-pro guide to the Black-76 values and sensitivity measures shown in the Options Lab.",
    items: [
      {
        tag: "Pricing",
        title: "Theoretical option price",
        description:
          "Black-76 estimates a European option value from forward, strike, expiry, rate, volatility, and side. It is a model output, not an exchange quote.",
      },
      {
        tag: "Implied volatility",
        title: "Solve from an observed price",
        description:
          "When you enter a market price, the API can numerically solve for implied volatility; the entered price remains a user-supplied assumption.",
      },
      {
        tag: "Greeks",
        title: "Read price sensitivities",
        description:
          "Delta, Gamma, Theta, and Vega describe model sensitivities. Their values depend on the inputs and are not standalone predictions.",
      },
      {
        tag: "Feed limits",
        title: "Unavailable exchange fields",
        description:
          "Open interest, volume, and bid/ask need an authorized option-chain source. QuantAI leaves those fields unavailable instead of inventing exchange values.",
      },
    ],
  },
  architecturePage: {
    title: "A small system with explicit service boundaries",
    subtitle:
      "Next.js presents the research workflow, NestJS coordinates data and persistence, and the Python engine owns deterministic quantitative computation.",
    items: [
      {
        tag: "Web · :3003",
        title: "Research workstation",
        description:
          "Next.js App Router pages use @quant-ai/ui and shared DevLab UI/token primitives. Public pages avoid workstation polling; workspace pages expose service and freshness states.",
      },
      {
        tag: "API · :4003",
        title: "Domain and persistence boundary",
        description:
          "NestJS maps browser requests to market data, PostgreSQL records, public-source crawling, and compute services; SSE notifies clients about crawl and prediction changes.",
      },
      {
        tag: "Engine · :8003",
        title: "Deterministic quantitative compute",
        description:
          "FastAPI routes implement indicators, structure detection, Black-76 pricing/Greeks, chain summaries, setup scans, and request-scoped backtests.",
      },
      {
        tag: "Shared services",
        title: "Portal identity and AI Studio",
        description:
          "DevLab Portal provides the SSO integration. AI inference uses DevLab AI Studio Gateway only; QuantAI has no separate provider-key management.",
      },
    ],
  },
  aboutPage: {
    title: "About QuantAI",
    subtitle:
      "A Yuva DevLab personal research and engineering project for Indian market analytics.",
    sections: [
      {
        heading: "Our mission",
        body: "Make market-research inputs, freshness, model assumptions, and outcome tracking easier to inspect—without blurring delayed data and theoretical estimates.",
      },
      {
        heading: "Part of the Yuva DevLab ecosystem",
        body: "QuantAI integrates with DevLab Portal for identity, DevLab AI Studio Gateway for AI inference, and the shared DevLab UI and token packages.",
      },
      {
        heading: "Educational purpose only",
        body: "QuantAI is not registered with SEBI as an Investment Adviser or Research Analyst. Content is for general information and education only, not personalized investment advice or a recommendation to buy or sell securities. Consult a SEBI-registered professional before making investment decisions.",
      },
    ],
  },
} as const;
