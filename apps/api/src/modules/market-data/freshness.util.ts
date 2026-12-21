/**
 * @file apps/api/src/modules/market-data/freshness.util.ts
 * @description Deterministic DataFreshness classifier using configured age thresholds.
 */

import { DEFAULT_FRESHNESS_CONFIG } from "@quant-ai/config-defaults";
import { DataFreshness } from "@quant-ai/shared-types";

export function classifyFreshness(
  sourceTsIso: string | null,
  nowMs: number = Date.now(),
): { freshness: DataFreshness; ageMs: number | null } {
  if (!sourceTsIso) {
    return { freshness: DataFreshness.UNAVAILABLE, ageMs: null };
  }
  const parsedMs = Date.parse(sourceTsIso);
  if (!Number.isFinite(parsedMs)) {
    return { freshness: DataFreshness.UNAVAILABLE, ageMs: null };
  }
  const ageMs = Math.max(0, nowMs - parsedMs);
  if (ageMs <= DEFAULT_FRESHNESS_CONFIG.liveMaxAgeMs) {
    return { freshness: DataFreshness.LIVE, ageMs };
  }
  if (ageMs <= DEFAULT_FRESHNESS_CONFIG.delayedMaxAgeMs) {
    return { freshness: DataFreshness.DELAYED, ageMs };
  }
  if (ageMs <= DEFAULT_FRESHNESS_CONFIG.staleMaxAgeMs) {
    return { freshness: DataFreshness.STALE, ageMs };
  }
  return { freshness: DataFreshness.UNAVAILABLE, ageMs };
}
