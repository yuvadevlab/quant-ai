"use client";

/**
 * @file apps/web/src/lib/use-realtime-events.ts
 * @description Subscribes to QuantAI API SSE stream using canonical shared event names.
 */

import { useEffect } from "react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  type RealtimeEventType,
} from "@quant-ai/shared-types";

export interface RealtimeMessageEnvelope<TPayload = Record<string, unknown>> {
  readonly type: RealtimeEventType;
  readonly timestamp: string;
  readonly payload?: TPayload;
}

export function useRealtimeEvent<TPayload = Record<string, unknown>>(
  eventName: RealtimeEventType,
  handler: (payload?: TPayload) => void,
): void {
  useEffect(() => {
    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API
    ).replace(/\/+$/, "");

    const source = new EventSource(`${apiBase}${ApiRoute.EVENTS_STREAM}`);
    const listener = (event: MessageEvent<string>) => {
      try {
        const parsed = JSON.parse(
          event.data,
        ) as RealtimeMessageEnvelope<TPayload>;
        handler(parsed.payload);
      } catch {
        handler(undefined);
      }
    };
    source.addEventListener(eventName, listener as EventListener);
    return () => {
      source.removeEventListener(eventName, listener as EventListener);
      source.close();
    };
  }, [eventName, handler]);
}
