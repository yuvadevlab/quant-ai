"use client";

/**
 * @file apps/web/src/lib/use-live-status.ts
 * @description Lightweight client hook polling QuantAI API for real freshness and gateway status.
 */

import { useEffect, useState } from "react";
import { ApiRoute, DEFAULT_SERVICE_URLS, DataFreshness } from "@quant-ai/shared-types";

export interface LiveNewsItem {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly source: string;
  readonly publishedAt: string | null;
}

export interface LiveSystemStatus {
  readonly loading: boolean;
  readonly apiReachable: boolean;
  readonly freshness: DataFreshness;
  readonly aiStatusAvailable: boolean;
  readonly aiConfigured: boolean;
  readonly indices: readonly {
    readonly symbol: string;
    readonly name: string;
    readonly lastPrice: number | null;
    readonly changePct: number | null;
    readonly freshness: DataFreshness;
  }[];
  readonly newsCount: number;
  readonly newsItems: readonly LiveNewsItem[];
}

const INITIAL_STATUS: LiveSystemStatus = {
  loading: true,
  apiReachable: false,
  freshness: DataFreshness.UNAVAILABLE,
  aiStatusAvailable: false,
  aiConfigured: false,
  indices: [],
  newsCount: 0,
  newsItems: [],
};

function getApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(/\/+$/, "");
}

async function fetchProbe<T>(
  url: string,
): Promise<{ readonly reachable: boolean; readonly data: T | null }> {
  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(3_000) });
  } catch {
    return { reachable: false, data: null };
  }
  if (!response.ok) return { reachable: false, data: null };
  try {
    return { reachable: true, data: (await response.json()) as T };
  } catch {
    return { reachable: true, data: null };
  }
}

export function useLiveStatus(): LiveSystemStatus {
  const [status, setStatus] = useState<LiveSystemStatus>(INITIAL_STATUS);

  useEffect(() => {
    let active = true;
    const apiBase = getApiBase();

    async function load() {
      const [health, market, assistant, news] = await Promise.all([
        fetchProbe<{ readonly status?: string }>(`${apiBase}${ApiRoute.HEALTH}`),
        fetchProbe<{
          freshness?: DataFreshness;
          indices?: {
            readonly symbol: string;
            readonly name: string;
            readonly last?: number | null;
            readonly lastPrice?: number | null;
            readonly changePct?: number | null;
            readonly freshness?: DataFreshness;
            readonly provenance?: { readonly freshness?: DataFreshness };
          }[];
        }>(`${apiBase}${ApiRoute.MARKET_OVERVIEW}`),
        fetchProbe<{ configured?: boolean }>(`${apiBase}${ApiRoute.ASSISTANT_STATUS}`),
        fetchProbe<{ items?: LiveNewsItem[] }>(`${apiBase}${ApiRoute.NEWS}`),
      ]);

      if (!active) return;

      const apiReachable = health.reachable;
      let freshness = DataFreshness.UNAVAILABLE;
      let indices: LiveSystemStatus["indices"] = [];
      let aiStatusAvailable = false;
      let aiConfigured = false;
      let newsCount = 0;
      let newsItems: LiveNewsItem[] = [];

      if (market.reachable && market.data) {
        const rawIndices = Array.isArray(market.data.indices) ? market.data.indices : [];
        indices = rawIndices.map((item) => ({
          symbol: item.symbol,
          name: item.name,
          lastPrice: item.last ?? item.lastPrice ?? null,
          changePct: item.changePct ?? null,
          freshness: item.provenance?.freshness ?? item.freshness ?? DataFreshness.UNAVAILABLE,
        }));
        freshness =
          market.data.freshness ??
          indices.find((i) => i.freshness !== DataFreshness.UNAVAILABLE)?.freshness ??
          DataFreshness.UNAVAILABLE;
      }

      if (assistant.reachable && assistant.data) {
        aiStatusAvailable = true;
        aiConfigured = Boolean(assistant.data.configured);
      }

      if (news.reachable && news.data) {
        newsItems = Array.isArray(news.data.items) ? news.data.items : [];
        newsCount = newsItems.length;
      }

      setStatus({
        loading: false,
        apiReachable,
        freshness,
        aiStatusAvailable,
        aiConfigured,
        indices,
        newsCount,
        newsItems,
      });
    }

    void load();
    const pollTimer = window.setInterval(() => void load(), 30_000);
    return () => {
      active = false;
      window.clearInterval(pollTimer);
    };
  }, []);

  return status;
}
