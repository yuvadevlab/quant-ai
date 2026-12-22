/**
 * @file apps/web/src/features/profile/profile.types.ts
 * @description Types and enums for user market research preferences.
 */

import type { CallHorizon, CurrencyCode, InstrumentFocus } from "@quant-ai/shared-types";

export enum ExchangeOption {
  NSE = "NSE",
  BSE = "BSE",
}

export interface StoredPreferences {
  readonly currency: CurrencyCode;
  readonly defaultExchange: ExchangeOption;
  readonly defaultHorizon: CallHorizon;
  readonly defaultInstrument: InstrumentFocus;
}
