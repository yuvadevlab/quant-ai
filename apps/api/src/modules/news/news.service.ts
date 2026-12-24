/**
 * @file apps/api/src/modules/news/news.service.ts
 * @description Business logic for news listing and external feed URL safety validation.
 */

import { Injectable } from "@nestjs/common";
import type { NewsFeedResponse } from "@quant-ai/shared-types";
import { NewsRepository } from "./news.repository";
import { isSafeExternalHttpsUrl } from "./ssrf-guard.util";

@Injectable()
export class NewsService {
  constructor(private readonly repository: NewsRepository) {}

  listNews(): Promise<NewsFeedResponse> {
    return this.repository.findLatest();
  }

  validateFeedUrl(url: string) {
    return {
      url,
      allowed: isSafeExternalHttpsUrl(url),
    };
  }
}
