/**
 * @file packages/shared-types/src/routes.ts
 * @description Centralized API routes, web routes, query keys, headers, and storage keys.
 */

/** Canonical frontend route paths. */
export enum AppRoute {
  HOME = "/",
  PREDICTIONS = "/predictions",
  ANALYTICS = "/analytics",
  ASSISTANT = "/assistant",
  CONFIG = "/config",
  OPTIONS = "/options",
  STRATEGY_LAB = "/strategy-lab",
  PROFILE = "/profile",
}

/** Canonical backend API route prefixes (under /api/v1). */
export enum ApiRoute {
  PREFIX = "/api/v1",
  HEALTH = "/api/v1/health",
  AUTH_ME = "/api/v1/auth/me",
  AUTH_SSO_URL = "/api/v1/auth/sso-url",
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
  ASSISTANT_STATUS = "/api/v1/assistant/status",
  ASSISTANT_THREADS = "/api/v1/assistant/threads",
  ASSISTANT_CHAT = "/api/v1/assistant/chat",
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
  PREFERENCES = "quantai-preferences",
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
