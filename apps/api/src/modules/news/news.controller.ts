/**
 * @file apps/api/src/modules/news/news.controller.ts
 * @description HTTP controller exposing news feed listing endpoints.
 */

import { Controller, Get } from "@nestjs/common";
import { NewsService } from "./news.service";

@Controller("news")
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get()
  listNews() {
    return this.newsService.listNews();
  }
}
