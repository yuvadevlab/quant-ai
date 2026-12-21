/**
 * @file apps/api/src/common/realtime-events.service.ts
 * @description In-process RxJS event bus pushing instant SSE updates when crawls or scans finish.
 */

import { Injectable } from "@nestjs/common";
import { Subject, type Observable } from "rxjs";
import type { RealtimeEventType } from "@quant-ai/shared-types";

export interface RealtimeEvent {
  readonly type: RealtimeEventType;
  readonly timestamp: string;
  readonly payload?: Record<string, unknown>;
}

@Injectable()
export class RealtimeEventsService {
  private readonly stream$ = new Subject<RealtimeEvent>();

  emit(type: RealtimeEventType, payload?: Record<string, unknown>): void {
    this.stream$.next({
      type,
      timestamp: new Date().toISOString(),
      payload,
    });
  }

  events(): Observable<RealtimeEvent> {
    return this.stream$.asObservable();
  }
}
