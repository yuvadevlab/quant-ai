/**
 * @file apps/api/src/modules/news/news.service.ts
 * @description Business logic for news listing and external feed URL safety validation.
 */

import { Injectable } from "@nestjs/common";
import { NewsRepository } from "./news.repository";
import { isSafeExternalHttpsUrl } from "./ssrf-guard.util";

@Injectable()
export class NewsService {
  constructor(private readonly repository: NewsRepository) {}

  listNews() {
    return this.repository.findLatest();
  }

  validateFeedUrl(url: string) {
    return {
      url,
      allowed: isSafeExternalHttpsUrl(url),
    };
  }
}
