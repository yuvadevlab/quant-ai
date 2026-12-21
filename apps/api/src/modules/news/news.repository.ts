/**
 * @file apps/api/src/modules/news/news.repository.ts
 * @description Delegates news reads to the unified crawl-based SourcesService.
 */

import { Injectable } from "@nestjs/common";
import { SourcesService } from "../sources/sources.service";

@Injectable()
export class NewsRepository {
  constructor(private readonly sourcesService: SourcesService) {}

  async findLatest() {
    await this.sourcesService.ensureInitialCrawl();
    return this.sourcesService.getNewsSnapshot();
  }
}
