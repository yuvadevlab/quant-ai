"use client";

/**
 * @file apps/web/src/providers/live/LiveDataProvider.tsx
 * @description Single shared poller + SSE multiplexer gated behind opt-in Live toggle and manual refresh.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  type RealtimeEventType,
} from "@quant-ai/shared-types";
import { QUANTAI_TIMINGS } from "@/lib/app-constants";
import {
  INITIAL_LIVE_STATUS,
  LiveDataContext,
  type LiveNewsItem,
  type LiveSystemStatus,
  type RealtimeListener,
} from "./live-data-context";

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

export function LiveDataProvider({ children }: { readonly children: ReactNode }) {
  const [status, setStatus] = useState<LiveSystemStatus>(INITIAL_LIVE_STATUS);
  const [liveEnabled, setLiveEnabled] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const listenersRef = useRef<Map<RealtimeEventType, Set<RealtimeListener>>>(new Map());

  const loadStatus = useCallback(async () => {
    const apiBase = getApiBase();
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
  }, []);

  const refreshNow = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await loadStatus();
    } finally {
      setIsRefreshing(false);
    }
  }, [loadStatus]);

  const toggleLive = useCallback(() => {
    setLiveEnabled((prev) => !prev);
  }, []);

  // Track tab visibility so background tabs never keep Neon or Cloud Run awake
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  // Fetch once on initial mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStatus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadStatus]);

  // Only poll and open EventSource when the user explicitly toggles Live ON and tab is visible
  useEffect(() => {
    if (!liveEnabled || !isTabVisible) return;

    const immediateTimer = window.setTimeout(() => {
      void loadStatus();
    }, 0);
    const pollTimer = window.setInterval(
      () => void loadStatus(),
      QUANTAI_TIMINGS.STATUS_POLL_INTERVAL_MS,
    );

    const apiBase = getApiBase();
    const source = new EventSource(`${apiBase}${ApiRoute.EVENTS_STREAM}`);
    const eventNames = new Set<RealtimeEventType>(listenersRef.current.keys());

    const dispatch = (eventName: RealtimeEventType) => (event: MessageEvent<string>) => {
      let payload: Record<string, unknown> | undefined;
      try {
        const parsed = JSON.parse(event.data) as { payload?: Record<string, unknown> };
        payload = parsed.payload;
      } catch {
        payload = undefined;
      }
      const handlers = listenersRef.current.get(eventName);
      if (!handlers) return;
      for (const fn of handlers) {
        fn(payload);
      }
    };

    const attached = new Map<RealtimeEventType, EventListener>();
    for (const name of eventNames) {
      const listener = dispatch(name) as EventListener;
      attached.set(name, listener);
      source.addEventListener(name, listener);
    }

    return () => {
      window.clearTimeout(immediateTimer);
      window.clearInterval(pollTimer);
      for (const [name, listener] of attached.entries()) {
        source.removeEventListener(name, listener);
      }
      source.close();
    };
  }, [liveEnabled, isTabVisible, loadStatus]);

  const subscribeEvent = useCallback((eventName: RealtimeEventType, listener: RealtimeListener) => {
    let set = listenersRef.current.get(eventName);
    if (!set) {
      set = new Set();
      listenersRef.current.set(eventName, set);
    }
    set.add(listener);
    return () => {
      const current = listenersRef.current.get(eventName);
      if (!current) return;
      current.delete(listener);
      if (current.size === 0) {
        listenersRef.current.delete(eventName);
      }
    };
  }, []);

  const value = useMemo(
    () => ({
      status,
      liveEnabled,
      isRefreshing,
      toggleLive,
      refreshNow,
      subscribeEvent,
    }),
    [status, liveEnabled, isRefreshing, toggleLive, refreshNow, subscribeEvent],
  );

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}
