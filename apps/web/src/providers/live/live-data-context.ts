"use client";

/**
 * @file apps/web/src/providers/live/live-data-context.ts
 * @description Shared live status, manual refresh, and opt-in EventSource subscription context.
 */

import { createContext, useContext } from "react";
import { DataFreshness, type RealtimeEventType } from "@quant-ai/shared-types";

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

export const INITIAL_LIVE_STATUS: LiveSystemStatus = {
  loading: true,
  apiReachable: false,
  freshness: DataFreshness.UNAVAILABLE,
  aiStatusAvailable: false,
  aiConfigured: false,
  indices: [],
  newsCount: 0,
  newsItems: [],
};

export type RealtimeListener = (payload?: Record<string, unknown>) => void;

export interface LiveDataContextValue {
  readonly status: LiveSystemStatus;
  readonly liveEnabled: boolean;
  readonly isRefreshing: boolean;
  readonly toggleLive: () => void;
  readonly refreshNow: () => Promise<void>;
  readonly subscribeEvent: (eventName: RealtimeEventType, listener: RealtimeListener) => () => void;
}

export const LiveDataContext = createContext<LiveDataContextValue | null>(null);

export function useLiveData(): LiveDataContextValue {
  const ctx = useContext(LiveDataContext);
  if (!ctx) {
    throw new Error("useLiveData must be used within a LiveDataProvider");
  }
  return ctx;
}
