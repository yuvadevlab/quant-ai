/**
 * @file packages/shared-types/src/http.constants.ts
 * @description Default local service URLs and outbound HTTP timeout settings.
 */

import rootPkg from "../../../package.json";

/** Default local service base URLs used when environment overrides are unset. */
export const DEFAULT_SERVICE_URLS = {
  WEB: "http://localhost:3003",
  API: "http://localhost:4003",
  QUANT_ENGINE: "http://localhost:8003",
  AI_STUDIO_GATEWAY: "http://localhost:8002",
} as const;

/** Default outbound HTTP timeouts (milliseconds). */
export const DEFAULT_HTTP_TIMEOUTS = {
  MARKET_DATA_MS: 8_000,
  QUANT_ENGINE_MS: 5_000,
  QUANT_SCAN_MS: 25_000,
  QUANT_REPRICE_MS: 15_000,
  HEALTH_PROBE_MS: 3_000,
  AI_GATEWAY_MS: 30_000,
} as const;

/** Canonical HTTP content-type value for JSON payloads. */
export const CONTENT_TYPE_JSON = "application/json";

/** DevLab AI Studio Gateway integration defaults and env keys. */
export const AI_STUDIO_CONFIG = {
  STREAM_PATH: "/api/v1/gateway/runs/stream",
  APP_SLUG_ENV: "AI_STUDIO_APP_SLUG",
  APP_KEY_ENV: "AI_STUDIO_APP_KEY",
  GATEWAY_URL_ENV: "AI_STUDIO_GATEWAY_URL",
  PROFILE_SLUG_ENV: "AI_STUDIO_PROFILE_SLUG",
  DEFAULT_APP_SLUG: rootPkg.name,
  DEFAULT_PROFILE_SLUG: "quant-research-assistant",
} as const;

/** Read-only MCP tool names exposed to DevLab AI Studio Gateway. */
export enum QuantMcpToolName {
  GET_MARKET_OVERVIEW = "get_market_overview",
  GET_SOURCE_FRESHNESS = "get_source_freshness",
  GET_RECENT_NEWS = "get_recent_news",
  GET_PREDICTION_HISTORY = "get_prediction_history",
  GET_PERFORMANCE_METRICS = "get_performance_metrics",
}
