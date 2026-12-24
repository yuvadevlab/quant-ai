"use client";

/**
 * @file apps/web/src/features/overview/components/use-overview-data.ts
 * @description Loads overview predictions and performance data with a retryable failure state.
 */

import { useCallback, useEffect, useState } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  RealtimeEventType,
  type PerformanceSummaryResponse,
} from "@quant-ai/shared-types";
import { useRealtimeEvent } from "@/lib/use-realtime-events";
import type { ActivePredictionCard } from "./OverviewActiveCalls";

async function requestJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Overview request failed (${response.status}).`);
  return (await response.json()) as T;
}

function hasSummaryShape(value: unknown): value is PerformanceSummaryResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "opportunityMetrics" in value &&
    "tradeMetrics" in value
  );
}

/** Loads overview metrics, active calls, and their explicit request state. */
export function useOverviewData() {
  const [calls, setCalls] = useState<readonly ActivePredictionCard[]>([]);
  const [summary, setSummary] = useState<PerformanceSummaryResponse | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [callsLoadError, setCallsLoadError] = useState(false);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
      /\/+$/,
      "",
    );
    const [callsResult, summaryResult] = await Promise.allSettled([
      requestJson<ActivePredictionCard[]>(`${apiBase}${ApiRoute.PREDICTIONS}`),
      requestJson<PerformanceSummaryResponse>(`${apiBase}${ApiRoute.PERFORMANCE_SUMMARY}`),
    ]);
    let failed = false;

    const callsFailed = callsResult.status !== "fulfilled" || !Array.isArray(callsResult.value);
    if (!callsFailed && callsResult.status === "fulfilled") {
      setCalls(callsResult.value.slice(0, 3));
    } else failed = true;
    setCallsLoadError(callsFailed);

    if (summaryResult.status === "fulfilled" && hasSummaryShape(summaryResult.value)) {
      setSummary(summaryResult.value);
    } else failed = true;

    setLoadError(failed);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void reload(), 0);
    return () => window.clearTimeout(timer);
  }, [reload]);

  useRealtimeEvent(RealtimeEventType.PREDICTIONS_UPDATED, reload);

  return { calls, summary, loading, callsLoadError, loadError, reload };
}
