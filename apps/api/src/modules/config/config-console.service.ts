/**
 * @file apps/api/src/modules/config/config-console.service.ts
 * @description Business logic for reading and drafting immutable configuration versions.
 */

import { Injectable } from "@nestjs/common";
import { ConfigNamespace, ConfigStatus } from "@quant-ai/shared-types";
import type { CreateConfigVersionInput } from "@quant-ai/validation";
import { ConfigConsoleRepository } from "./config-console.repository.js";

@Injectable()
export class ConfigConsoleService {
  constructor(private readonly repository: ConfigConsoleRepository) {}

  listNamespaces() {
    return this.repository.findAll();
  }

  getNamespace(namespace: ConfigNamespace) {
    return this.repository.findByNamespace(namespace);
  }

  draftVersion(body: CreateConfigVersionInput) {
    return {
      namespace: body.namespace,
      status: ConfigStatus.DRAFT,
      reason: body.reason,
      effectiveFrom: body.effectiveFrom ?? new Date().toISOString(),
      message:
        "Configuration schema validated. Connect DATABASE_URL and run Prisma migrations to persist immutable versions.",
    };
  }
}
