/**
 * @file apps/api/src/modules/assistant/assistant.controller.ts
 * @description HTTP controller exposing AI Research Assistant status, persisted threads/messages, and gateway chat proxy.
 */

import { Body, Controller, Delete, Get, Headers, Param, Post, Res } from "@nestjs/common";
import type { Response } from "express";
import { HttpHeaderKey } from "@quant-ai/shared-types";
import { AssistantService, type SaveAssistantMessageInput } from "./assistant.service";

interface ChatRequestBody {
  readonly message?: string;
  readonly threadId?: string;
  readonly modelId?: string;
}

interface CreateThreadBody {
  readonly title?: string;
}

@Controller("assistant")
export class AssistantController {
  constructor(private readonly assistantService: AssistantService) {}

  @Get("status")
  getStatus() {
    return this.assistantService.getStatus();
  }

  @Get("threads")
  listThreads(@Headers(HttpHeaderKey.AUTHORIZATION) authorization?: string) {
    return this.assistantService.listThreads(authorization);
  }

  @Post("threads")
  createThread(
    @Headers(HttpHeaderKey.AUTHORIZATION) authorization: string | undefined,
    @Body() body: CreateThreadBody,
  ) {
    return this.assistantService.createThread(authorization, body?.title);
  }

  @Get("threads/:threadId")
  getThread(
    @Headers(HttpHeaderKey.AUTHORIZATION) authorization: string | undefined,
    @Param("threadId") threadId: string,
  ) {
    return this.assistantService.getThread(authorization, threadId);
  }

  @Post("threads/:threadId/messages")
  saveMessage(
    @Headers(HttpHeaderKey.AUTHORIZATION) authorization: string | undefined,
    @Param("threadId") threadId: string,
    @Body() body: SaveAssistantMessageInput,
  ) {
    return this.assistantService.saveMessage(authorization, threadId, body);
  }

  @Delete("threads/:threadId")
  deleteThread(
    @Headers(HttpHeaderKey.AUTHORIZATION) authorization: string | undefined,
    @Param("threadId") threadId: string,
  ) {
    return this.assistantService.deleteThread(authorization, threadId);
  }

  @Post("chat")
  async chat(
    @Body() body: ChatRequestBody,
    @Headers(HttpHeaderKey.AUTHORIZATION) authorization: string | undefined,
    @Res() res: Response,
  ) {
    const status = this.assistantService.getStatus();
    const bearerToken = authorization?.startsWith("Bearer ")
      ? authorization
      : status.configured
        ? `Bearer ${process.env.AI_STUDIO_APP_KEY ?? ""}`
        : "";
    if (!bearerToken) {
      res.status(503).json({
        error: "AI_STUDIO_APP_KEY is not configured on the QuantAI API.",
        configured: false,
        gatewayUrl: status.gatewayUrl,
      });
      return;
    }

    try {
      const upstream = await fetch(status.streamEndpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: bearerToken,
        },
        body: JSON.stringify({
          appSlug: status.appSlug,
          profileSlug: status.profileSlug,
          threadId: body.threadId,
          modelId: body.modelId,
          prompt: body.message ?? "",
        }),
      });

      res.status(upstream.status);
      const contentType = upstream.headers.get("content-type");
      if (contentType) {
        res.setHeader("content-type", contentType);
      }
      const text = await upstream.text();
      res.send(text);
    } catch {
      res.status(502).json({
        error: "Unable to reach DevLab AI Studio Gateway.",
        configured: true,
        gatewayUrl: status.gatewayUrl,
      });
    }
  }
}
