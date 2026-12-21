/**
 * @file apps/api/src/modules/sources/sources.controller.ts
 * @description HTTP controller for configurable crawlable intelligence sources and async crawl jobs.
 */

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UsePipes,
} from "@nestjs/common";
import {
  createSourceSchema,
  triggerCrawlSchema,
  updateSourceSchema,
  type CreateSourceInput,
  type TriggerCrawlInput,
  type UpdateSourceInput,
} from "@quant-ai/validation";
import { ZodValidationPipe } from "../../common/zod-validation.pipe";
import { SourcesService } from "./sources.service";

@Controller("sources")
export class SourcesController {
  constructor(private readonly sourcesService: SourcesService) {}

  @Get()
  listSources() {
    return this.sourcesService.listSources();
  }

  @Post()
  @UsePipes(new ZodValidationPipe(createSourceSchema))
  createSource(@Body() body: CreateSourceInput) {
    return this.sourcesService.createSource(body);
  }

  @Patch(":id")
  updateSource(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(updateSourceSchema)) body: UpdateSourceInput,
  ) {
    return this.sourcesService.updateSource(id, body);
  }

  @Post("crawl")
  @HttpCode(HttpStatus.ACCEPTED)
  @UsePipes(new ZodValidationPipe(triggerCrawlSchema))
  triggerCrawl(@Body() body: TriggerCrawlInput) {
    return this.sourcesService.triggerCrawl(body.sourceIds);
  }

  @Get("jobs")
  listJobs() {
    return this.sourcesService.listJobs();
  }

  @Get("jobs/:id")
  getJob(@Param("id") id: string) {
    return this.sourcesService.getJob(id);
  }
}
