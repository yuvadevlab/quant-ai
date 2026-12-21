/**
 * @file apps/api/src/modules/market-data/market-data.types.ts
 * @description Replaceable provider adapter contract for live/delayed Indian market quotes.
 */

import type { IndexSnapshot, MarketDataProviderId } from "@quant-ai/shared-types";

export interface MarketDataProviderAdapter {
  readonly providerId: MarketDataProviderId;
  isConfigured(): boolean;
  fetchIndexSnapshots(
    symbols: readonly string[],
  ): Promise<readonly IndexSnapshot[]>;
}
