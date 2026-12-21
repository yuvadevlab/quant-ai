/**
 * @file apps/api/src/modules/assistant/assistant.controller.ts
 * @description HTTP controller exposing AI Research Assistant gateway status and thread listing.
 */

import { Controller, Get } from "@nestjs/common";
import { AssistantService } from "./assistant.service";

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
}
