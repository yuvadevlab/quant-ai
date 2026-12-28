"use client";

/**
 * @file apps/web/src/lib/use-live-status.ts
 * @description Reads shared QuantAI system status from LiveDataProvider (zero duplicate polling).
 */

import { useContext } from "react";
import {
  INITIAL_LIVE_STATUS,
  LiveDataContext,
  type LiveNewsItem,
  type LiveSystemStatus,
} from "@/providers/live/live-data-context";

export type { LiveNewsItem, LiveSystemStatus };

export function useLiveStatus(): LiveSystemStatus {
  const ctx = useContext(LiveDataContext);
  return ctx?.status ?? INITIAL_LIVE_STATUS;
}
