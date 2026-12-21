/**
 * @file apps/api/src/modules/freshness/freshness.repository.ts
 * @description Reads configured intelligence source health records from the Sources repository.
 */

import { Injectable } from "@nestjs/common";
import { SourcesRepository } from "../sources/sources.repository";

@Injectable()
export class FreshnessRepository {
  constructor(private readonly sourcesRepository: SourcesRepository) {}

  findAllSourceHealth() {
    return this.sourcesRepository.listSources().map((source) => ({
      sourceId: source.id,
      name: source.name,
      type: source.type,
      enabled: source.enabled,
      permission: source.permission,
      reliability: source.reliability,
      freshness: source.health.freshness,
      lastSuccessAt: source.health.lastSuccessAt,
      lastErrorAt: source.health.lastErrorAt,
      lastErrorMsg: source.health.lastErrorMsg,
      itemCount: source.health.itemCount,
    }));
  }
}
