/**
 * @file apps/api/src/modules/events/events.controller.ts
 * @description Server-Sent Events (SSE) stream pushing crawl and prediction updates instantly to browsers.
 */

import { Controller, Sse, type MessageEvent } from "@nestjs/common";
import { map, type Observable } from "rxjs";
import { RealtimeEventsService } from "../../common/realtime-events.service";

@Controller("events")
export class EventsController {
  constructor(private readonly realtime: RealtimeEventsService) {}

  @Sse("stream")
  stream(): Observable<MessageEvent> {
    return this.realtime.events().pipe(
      map((event) => ({
        type: event.type,
        data: event,
      })),
    );
  }
}
