/**
 * @file apps/web/src/lib/ui-copy/research.ts
 * @description Centralized copy for news, stock research, and strategy catalog workflows.
 */

import { CallHorizon, ReliabilityTier, StrategyValidationStatus } from "@quant-ai/shared-types";

/** News desk labels and empty, loading, and error states. */
export const NEWS_UI_COPY = {
  eyebrow: "Market-moving context",
  title: "News intelligence",
  subtitle: "A focused feed of indexed headlines with source and freshness context.",
  filterAriaLabel: "Filter news category",
  filters: {
    all: "All",
    market: "Market",
    macro: "Macro",
    stocks: "Stocks",
  },
  refresh: "Refresh feed",
  refreshing: "Refreshing…",
  loading: "Loading indexed stories…",
  errorLoad:
    "The News API could not load the indexed feed. Check the QuantAI API connection and retry.",
  emptyTitle: "No news items indexed yet",
  emptyDescription: "Configure public feeds and run a crawl to populate this desk.",
  emptyFilterTitle: "No stories match this filter",
  emptyFilterDescription: "Try another category or view all indexed stories.",
  storyCountLabel: "Indexed stories",
  lastChecked: "Snapshot checked",
  publicationUnavailable: "Publication time unavailable",
  summaryUnavailable: "No summary was provided by this source.",
  sourceLabel: "Source",
  symbolsLabel: "Symbols",
  sectorsLabel: "Sectors",
  sourceReliability: {
    [ReliabilityTier.OFFICIAL]: "Official",
    [ReliabilityTier.TIER_1_MEDIA]: "Tier 1 media",
    [ReliabilityTier.RESEARCH]: "Research",
    [ReliabilityTier.COMMUNITY]: "Community",
  },
  filterExplanation:
    "Categories come from extracted story tags, not an AI relevance score. Open the page guide to see how each filter works.",
} as const;

/** Stock research and personal watchlist labels and states. */
export const RESEARCH_UI_COPY = {
  eyebrow: "Company discovery",
  title: "Stock research",
  subtitle:
    "Build a personal symbol list and keep data coverage visible as research sources come online.",
  removeAriaLabel: "Remove",
  searchLabel: "Search your watchlist",
  searchPlaceholder: "Search symbol or company…",
  symbolLabel: "Symbol",
  symbolPlaceholder: "e.g. RELIANCE…",
  companyLabel: "Company name",
  companyPlaceholder: "e.g. Reliance Industries…",
  addButton: "Add to watchlist",
  addingButton: "Adding…",
  removeButton: "Remove",
  loading: "Loading your watchlist…",
  errorLoad:
    "The watchlist API could not load your items. Check the QuantAI API connection and retry.",
  errorSave: "The watchlist API could not save this symbol. Check the connection and retry.",
  errorRemove: "The watchlist API could not remove this item. Check the connection and retry.",
  errorDuplicate: "This symbol is already in your watchlist.",
  errorInvalid: "Enter a valid symbol and company name.",
  saved: "Added to your watchlist.",
  emptyTitle: "Your watchlist is empty",
  emptyDescription:
    "Add a symbol to keep it in your personal research workspace. Quotes and signals remain unavailable until a supported equity data source is connected.",
  emptySearchTitle: "No matching symbols",
  emptySearchDescription: "Try another symbol or company name.",
  detailTitle: "Research coverage",
  detailDescription:
    "Your saved list is private to your account. Equity quotes, technical signals, and linked company news are not connected yet.",
  coverageLabel: "Coverage",
  coverageUnavailable: "Not connected",
  priceLabel: "Last price",
  changeLabel: "Change",
  signalLabel: "Signal",
  unavailable: "—",
  freshnessLabel: "Data freshness",
  listHeading: "Personal watchlist",
  addHeading: "Add a company",
} as const;

/** Strategy catalog content and validation-state labels. */
export const STRATEGY_CATALOG_UI_COPY = {
  heading: "Strategy catalog",
  subtitle: "Review the configured strategy definitions and their validation status.",
  loading: "Loading strategy catalog…",
  error:
    "The strategies API could not load the catalog. Check the QuantAI API connection and retry.",
  retry: "Retry",
  emptyTitle: "No strategies configured",
  emptyDescription: "Configured strategy definitions will appear here when available.",
  executionNotice:
    "Catalog status is descriptive metadata. The backtest runner below currently executes only the bars and signals you provide.",
  horizons: {
    [CallHorizon.INTRADAY]: "Intraday",
    [CallHorizon.SWING]: "Swing",
    [CallHorizon.POSITIONAL]: "Positional",
    [CallHorizon.LONG_TERM]: "Long-term",
  },
  validationStatus: {
    [StrategyValidationStatus.EXPERIMENTAL]: "Experimental",
    [StrategyValidationStatus.BACKTESTED]: "Backtested",
    [StrategyValidationStatus.WALK_FORWARD_VERIFIED]: "Walk-forward verified",
    [StrategyValidationStatus.VALIDATED]: "Validated",
    [StrategyValidationStatus.ARCHIVED]: "Archived",
  },
  horizonLabel: "Horizon",
} as const;
