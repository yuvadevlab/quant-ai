/**
 * @file apps/api/src/modules/news/news.controller.ts
 * @description HTTP controller exposing news feed listing endpoints.
 */

import { Controller, Get } from "@nestjs/common";
import type { NewsFeedResponse } from "@quant-ai/shared-types";
import { NewsService } from "./news.service";

@Controller("news")
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get()
  listNews(): Promise<NewsFeedResponse> {
    return this.newsService.listNews();
  }
}
