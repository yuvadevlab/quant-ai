/**
 * @file packages/shared-types/src/http.constants.ts
 * @description Default local service URLs and outbound HTTP timeout settings.
 */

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
  HEALTH_PROBE_MS: 3_000,
} as const;
