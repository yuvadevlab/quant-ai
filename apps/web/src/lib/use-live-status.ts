"use client";

/**
 * @file apps/web/src/lib/use-live-status.ts
 * @description Lightweight client hook polling QuantAI API for real freshness and gateway status.
 */

import { useEffect, useState } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
} from "@quant-ai/shared-types";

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
  readonly aiConfigured: boolean;
  readonly aiGatewayReachable: boolean;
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
  aiConfigured: false,
  aiGatewayReachable: false,
  indices: [],
  newsCount: 0,
  newsItems: [],
};

function getApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API
  ).replace(/\/+$/, "");
}

export function useLiveStatus(): LiveSystemStatus {
  const [status, setStatus] = useState<LiveSystemStatus>(INITIAL_STATUS);

  useEffect(() => {
    let active = true;
    const apiBase = getApiBase();

    async function load() {
      const [marketRes, assistantRes, newsRes] = await Promise.allSettled([
        fetch(`${apiBase}${ApiRoute.MARKET_OVERVIEW}`, {
          signal: AbortSignal.timeout(3_000),
        }),
        fetch(`${apiBase}${ApiRoute.ASSISTANT_STATUS}`, {
          signal: AbortSignal.timeout(3_000),
        }),
        fetch(`${apiBase}${ApiRoute.NEWS}`, {
          signal: AbortSignal.timeout(3_000),
        }),
      ]);

      if (!active) return;

      let apiReachable = false;
      let freshness = DataFreshness.UNAVAILABLE;
      let indices: LiveSystemStatus["indices"] = [];
      let aiConfigured = false;
      let aiGatewayReachable = false;
      let newsCount = 0;
      let newsItems: LiveNewsItem[] = [];

      if (marketRes.status === "fulfilled" && marketRes.value.ok) {
        apiReachable = true;
        const data = (await marketRes.value.json()) as {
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
        };
        const rawIndices = Array.isArray(data.indices) ? data.indices : [];
        indices = rawIndices.map((item) => ({
          symbol: item.symbol,
          name: item.name,
          lastPrice: item.last ?? item.lastPrice ?? null,
          changePct: item.changePct ?? null,
          freshness:
            item.provenance?.freshness ??
            item.freshness ??
            DataFreshness.UNAVAILABLE,
        }));
        freshness =
          data.freshness ??
          indices.find((i) => i.freshness !== DataFreshness.UNAVAILABLE)
            ?.freshness ??
          DataFreshness.UNAVAILABLE;
      }

      if (assistantRes.status === "fulfilled" && assistantRes.value.ok) {
        apiReachable = true;
        const data = (await assistantRes.value.json()) as {
          configured?: boolean;
        };
        aiConfigured = Boolean(data.configured);
        aiGatewayReachable = true;
      }

      if (newsRes.status === "fulfilled" && newsRes.value.ok) {
        apiReachable = true;
        const data = (await newsRes.value.json()) as {
          items?: LiveNewsItem[];
        };
        newsItems = Array.isArray(data.items) ? data.items : [];
        newsCount = newsItems.length;
      }

      setStatus({
        loading: false,
        apiReachable,
        freshness,
        aiConfigured,
        aiGatewayReachable,
        indices,
        newsCount,
        newsItems,
      });
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return status;
}
