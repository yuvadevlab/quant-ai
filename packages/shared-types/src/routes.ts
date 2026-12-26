/**
 * @file packages/shared-types/src/routes.ts
 * @description Centralized API routes, web routes, query keys, headers, and storage keys.
 */

import rootPkg from "../../../package.json";

/** Canonical application ID sourced from the repository root package name. */
export const APP_ID = rootPkg.name;

/** Canonical frontend route paths matching the QuantAI workspace structure. */
export enum AppRoute {
  HOME = "/dashboard",
  MARKET_INTELLIGENCE = "/market-intelligence",
  TRADING_CALLS = "/trading-calls",
  OPTIONS = "/options-intelligence",
  NEWS_INTELLIGENCE = "/news-intelligence",
  STOCK_RESEARCH = "/stock-research",
  ASSISTANT = "/assistant",
  STRATEGY_LAB = "/strategy-lab",
  PREDICTIONS = "/prediction-tracker",
  ANALYTICS = "/performance-analytics",
  PROFILE = "/settings",
  CONFIG = "/config",
}

/** Public unauthenticated SEO landing & documentation routes. */
export enum PublicRoute {
  WELCOME = "/",
  FEATURES = "/features",
  OPTIONS_GUIDE = "/options-guide",
  ARCHITECTURE = "/architecture",
  ABOUT = "/about",
}

/** Canonical backend API route prefixes (under /api/v1). */
export enum ApiRoute {
  PREFIX = "/api/v1",
  HEALTH = "/api/v1/health",
  AUTH_ME = "/api/v1/auth/me",
  AUTH_SSO_URL = "/api/v1/auth/sso-url",
  MARKET_OVERVIEW = "/api/v1/market/overview",
  MARKET_STATUS = "/api/v1/market/status",
  MARKET_HISTORY = "/api/v1/market/history",
  MARKET_INDICES = "/api/v1/market/indices",
  MARKET_BREADTH = "/api/v1/market/breadth",
  MARKET_INSIGHT = "/api/v1/market/insight",
  MARKET_PROVIDERS = "/api/v1/market/providers",
  FRESHNESS_SOURCES = "/api/v1/freshness/sources",
  SOURCES = "/api/v1/sources",
  SOURCES_CRAWL = "/api/v1/sources/crawl",
  SOURCES_JOBS = "/api/v1/sources/jobs",
  EVENTS_STREAM = "/api/v1/events/stream",
  INTELLIGENCE_OPPORTUNITIES = "/api/v1/intelligence/opportunities",
  OPTIONS = "/api/v1/options",
  OPTIONS_GREEKS = "/api/v1/options/greeks",
  NEWS = "/api/v1/news",
  RESEARCH = "/api/v1/research",
  PREDICTIONS = "/api/v1/predictions",
  PREDICTIONS_SCAN = "/api/v1/predictions/scan",
  PREDICTIONS_REFRESH = "/api/v1/predictions/refresh",
  PROFILE_PREFERENCES = "/api/v1/profile/preferences",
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
  SCAN = "/compute/scan",
  ESTIMATE_OPTION_PRICES = "/compute/estimate-option-prices",
  MARKET_INDEX_HISTORY = "/market/index-history",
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
  CONTENT_TYPE = "content-type",
  REQUEST_ID = "x-request-id",
  INTERNAL_ENGINE_KEY = "x-quant-engine-key",
}

/** Centralized DOM attribute names for theming and brand scoping. */
export enum DomAttribute {
  DATA_BRAND = "data-brand",
  DATA_THEME = "data-theme",
}

/** Canonical application brand identifier for CSS data attributes. */
export const APP_BRAND_ID = APP_ID;

/** Formats the root `data-theme` attribute value for a given mode. */
export function formatThemeAttr(mode: string): string {
  return `${APP_BRAND_ID}-${mode}`;
}

/** Centralized browser storage keys. */
export const StorageKey = {
  THEME: `${APP_ID}-theme`,
  AUTH_TOKEN: "devlab_access_token",
  PREFERENCES: `${APP_ID}-preferences`,
} as const;

/** Union of canonical browser storage key values. */
export type StorageKey = (typeof StorageKey)[keyof typeof StorageKey];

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
