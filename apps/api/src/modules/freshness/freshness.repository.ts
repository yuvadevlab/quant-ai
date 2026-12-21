/**
 * @file apps/api/src/modules/freshness/freshness.repository.ts
 * @description Data-access boundary for market-data provider configuration state.
 */

import { Injectable } from "@nestjs/common";
import { MARKET_DATA_PROVIDER_TOKEN_ENV } from "@quant-ai/config-defaults";
import { MarketDataProviderId } from "@quant-ai/shared-types";

export interface ProviderConfigRecord {
  readonly providerId: MarketDataProviderId;
  readonly configured: boolean;
}

@Injectable()
export class FreshnessRepository {
  findAllProviderConfigs(): readonly ProviderConfigRecord[] {
    return Object.values(MarketDataProviderId).map((providerId) => ({
      providerId,
      configured: Boolean(process.env[MARKET_DATA_PROVIDER_TOKEN_ENV[providerId]]),
    }));
  }
}
