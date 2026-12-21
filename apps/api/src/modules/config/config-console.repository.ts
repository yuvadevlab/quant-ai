/**
 * @file apps/api/src/modules/config/config-console.repository.ts
 * @description Data-access boundary for versioned runtime configuration namespaces.
 */

import { Injectable } from "@nestjs/common";
import { DEFAULT_CONFIG_BASELINES } from "@quant-ai/config-defaults";
import { ConfigNamespace, ConfigStatus } from "@quant-ai/shared-types";

export interface ConfigNamespaceRecord {
  readonly namespace: ConfigNamespace;
  readonly version: number;
  readonly status: ConfigStatus;
  readonly payload: Record<string, unknown>;
}

@Injectable()
export class ConfigConsoleRepository {
  findAll(): readonly ConfigNamespaceRecord[] {
    return Object.values(ConfigNamespace).map((namespace) => ({
      namespace,
      version: 1,
      status: ConfigStatus.ACTIVE,
      payload: DEFAULT_CONFIG_BASELINES[namespace],
    }));
  }

  findByNamespace(namespace: ConfigNamespace): ConfigNamespaceRecord {
    return {
      namespace,
      version: 1,
      status: ConfigStatus.ACTIVE,
      payload: DEFAULT_CONFIG_BASELINES[namespace] ?? {},
    };
  }
}
