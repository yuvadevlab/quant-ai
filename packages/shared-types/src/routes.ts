/**
 * @file packages/shared-types/src/routes.ts
 * @description Centralized API routes, web routes, query keys, headers, and storage keys.
 */

/** Canonical frontend route paths. */
export enum AppRoute {
  HOME = "/",
  INTELLIGENCE = "/intelligence",
  OPTIONS = "/options",
  NEWS = "/news",
  RESEARCH = "/research",
  CALLS = "/calls",
  TRACKER = "/tracker",
  PERFORMANCE = "/performance",
  STRATEGY_LAB = "/strategy-lab",
  ASSISTANT = "/assistant",
  CONFIG = "/config",
}

/** Canonical backend API route prefixes (under /api/v1). */
export enum ApiRoute {
  PREFIX = "/api/v1",
  HEALTH = "/api/v1/health",
  MARKET_OVERVIEW = "/api/v1/market/overview",
  MARKET_STATUS = "/api/v1/market/status",
  FRESHNESS_PROVIDERS = "/api/v1/freshness/providers",
  INTELLIGENCE_OPPORTUNITIES = "/api/v1/intelligence/opportunities",
  OPTIONS = "/api/v1/options",
  OPTIONS_GREEKS = "/api/v1/options/greeks",
  NEWS = "/api/v1/news",
  RESEARCH = "/api/v1/research",
  PREDICTIONS = "/api/v1/predictions",
  PERFORMANCE_SUMMARY = "/api/v1/performance/summary",
  STRATEGIES = "/api/v1/strategies",
  BACKTESTS = "/api/v1/backtests",
  CONFIG = "/api/v1/config",
  FLAGS = "/api/v1/flags",
  ASSISTANT_THREADS = "/api/v1/assistant/threads",
  MCP = "/api/v1/mcp",
}

/** Internal route paths exposed by services/quant-engine (:8003). */
export enum QuantEngineRoute {
  HEALTH = "/health",
  EMA = "/compute/ema",
  ATR = "/compute/atr",
  STRUCTURE = "/compute/structure",
  OPTIONS_GREEKS = "/compute/options/greeks",
  OPTIONS_CHAIN_SUMMARY = "/compute/options/chain-summary",
  BACKTEST = "/compute/backtest",
}

/** Centralized URL query parameter keys. */
export enum QueryParamKey {
  HORIZON = "horizon",
  SYMBOL = "symbol",
  EXPIRY = "expiry",
  TIMEFRAME = "timeframe",
  STATUS = "status",
  NAMESPACE = "namespace",
  REDIRECT = "redirect",
  TOKEN = "token",
}

/** Centralized HTTP header names. */
export enum HttpHeaderKey {
  AUTHORIZATION = "authorization",
  REQUEST_ID = "x-request-id",
  INTERNAL_ENGINE_KEY = "x-quant-engine-key",
}

/** Centralized browser storage keys. */
export enum StorageKey {
  THEME = "quantai-theme",
  AUTH_TOKEN = "devlab_access_token",
}

/** Canonical TanStack Query cache key prefixes. */
export enum QueryCacheKey {
  MARKET_OVERVIEW = "market-overview",
  MARKET_STATUS = "market-status",
  FRESHNESS = "freshness",
  PREDICTIONS = "predictions",
  PERFORMANCE = "performance",
  OPTIONS_CHAIN = "options-chain",
  NEWS = "news",
  STRATEGIES = "strategies",
  CONFIG = "config",
}
