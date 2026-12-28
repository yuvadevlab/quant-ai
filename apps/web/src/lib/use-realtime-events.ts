"use client";

/**
 * @file apps/web/src/lib/use-realtime-events.ts
 * @description Subscribes to shared opt-in QuantAI EventSource stream managed by LiveDataProvider.
 */

import { useContext, useEffect } from "react";
import { type RealtimeEventType } from "@quant-ai/shared-types";
import { LiveDataContext, type RealtimeListener } from "@/providers/live/live-data-context";

export interface RealtimeMessageEnvelope<TPayload = Record<string, unknown>> {
  readonly type: RealtimeEventType;
  readonly timestamp: string;
  readonly payload?: TPayload;
}

export function useRealtimeEvent<TPayload = Record<string, unknown>>(
  eventName: RealtimeEventType,
  handler: (payload?: TPayload) => void,
): void {
  const ctx = useContext(LiveDataContext);

  useEffect(() => {
    if (!ctx) return;
    const listener: RealtimeListener = (payload) => {
      handler(payload as TPayload | undefined);
    };
    return ctx.subscribeEvent(eventName, listener);
  }, [ctx, eventName, handler]);
}
