/**
 * @file apps/api/src/modules/assistant/assistant.controller.ts
 * @description HTTP controller exposing AI Research Assistant gateway status, threads, and chat proxy.
 */

import { Body, Controller, Get, Post, Res } from "@nestjs/common";
import type { Response } from "express";
import { AssistantService } from "./assistant.service";

interface ChatRequestBody {
  readonly message?: string;
  readonly threadId?: string;
  readonly modelId?: string;
}

@Controller("assistant")
export class AssistantController {
  constructor(private readonly assistantService: AssistantService) {}

  @Get("status")
  getStatus() {
    return this.assistantService.getStatus();
  }

  @Get("threads")
  listThreads() {
    return this.assistantService.listThreads();
  }

  @Post("chat")
  async chat(@Body() body: ChatRequestBody, @Res() res: Response) {
    const status = this.assistantService.getStatus();
    if (!status.configured) {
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
          "x-app-key": process.env.AI_STUDIO_APP_KEY ?? "",
        },
        body: JSON.stringify({
          appSlug: status.appSlug,
          profileSlug: status.profileSlug,
          threadId: body.threadId,
          modelId: body.modelId,
          message: body.message ?? "",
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
