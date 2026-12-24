"use client";

/**
 * @file apps/web/src/features/analytics/components/use-analytics-data.ts
 * @description Loads analytics metrics and open predictions with explicit request failure state.
 */

import { useCallback, useEffect, useState } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  PredictionStatus,
  RealtimeEventType,
  type PerformanceSummaryResponse,
} from "@quant-ai/shared-types";
import { useRealtimeEvent } from "@/lib/use-realtime-events";

/** Open prediction fields required by the analytics table. */
export interface OpenPredictionRow {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly status: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly moveFromEntryPct: number | null;
}

async function requestJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Analytics request failed (${response.status}).`);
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

/** Loads analytics API data and exposes retryable error state to the page. */
export function useAnalyticsData() {
  const [summary, setSummary] = useState<PerformanceSummaryResponse | null>(null);
  const [openRows, setOpenRows] = useState<readonly OpenPredictionRow[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
      /\/+$/,
      "",
    );
    const [summaryResult, predictionsResult] = await Promise.allSettled([
      requestJson<PerformanceSummaryResponse>(`${apiBase}${ApiRoute.PERFORMANCE_SUMMARY}`),
      requestJson<OpenPredictionRow[]>(`${apiBase}${ApiRoute.PREDICTIONS}`),
    ]);
    let failed = false;

    if (summaryResult.status === "fulfilled" && hasSummaryShape(summaryResult.value)) {
      setSummary(summaryResult.value);
    } else failed = true;

    if (predictionsResult.status === "fulfilled" && Array.isArray(predictionsResult.value)) {
      setOpenRows(
        predictionsResult.value.filter(
          (row) =>
            row.status === PredictionStatus.PUBLISHED || row.status === PredictionStatus.TRIGGERED,
        ),
      );
    } else failed = true;

    setLoadError(failed);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void reload(), 0);
    return () => window.clearTimeout(timer);
  }, [reload]);

  useRealtimeEvent(RealtimeEventType.PREDICTIONS_UPDATED, reload);

  return { summary, openRows, loading, loadError, reload };
}
