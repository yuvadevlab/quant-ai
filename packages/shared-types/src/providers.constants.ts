/**
 * @file packages/shared-types/src/providers.constants.ts
 * @description Canonical market-data provider metadata, endpoints, env keys, and benchmark index maps.
 */

import { MarketDataProviderId } from "./enums";

/** Maps each market-data provider to the environment variable holding its access token. */
export const MARKET_DATA_PROVIDER_TOKEN_ENV: Record<MarketDataProviderId, string> = {
  [MarketDataProviderId.UPSTOX]: "UPSTOX_ACCESS_TOKEN",
  [MarketDataProviderId.FYERS]: "FYERS_ACCESS_TOKEN",
  [MarketDataProviderId.DHAN]: "DHAN_ACCESS_TOKEN",
};

/** Human-readable display labels for supported market-data providers. */
export const MARKET_DATA_PROVIDER_LABELS: Record<MarketDataProviderId, string> = {
  [MarketDataProviderId.UPSTOX]: "Upstox",
  [MarketDataProviderId.FYERS]: "FYERS",
  [MarketDataProviderId.DHAN]: "DhanHQ",
};

/** Official REST base URLs for supported personal-use market-data providers. */
export const MARKET_DATA_PROVIDER_BASE_URLS: Record<MarketDataProviderId, string> = {
  [MarketDataProviderId.UPSTOX]: "https://api.upstox.com/v2",
  [MarketDataProviderId.FYERS]: "https://api-t1.fyers.in/data",
  [MarketDataProviderId.DHAN]: "https://api.dhan.co/v2",
};

/** Market-data provider REST endpoint paths. */
export const MARKET_DATA_PROVIDER_PATHS = {
  [MarketDataProviderId.UPSTOX]: "/market-quote/quotes",
  [MarketDataProviderId.FYERS]: "/quotes",
  [MarketDataProviderId.DHAN]: "/marketfeed/quote",
} as const;

/** Additional environment variable keys required by specific providers. */
export const MARKET_DATA_EXTRA_ENV = {
  FYERS_APP_ID: "FYERS_APP_ID",
  DHAN_CLIENT_ID: "DHAN_CLIENT_ID",
} as const;

/** Canonical benchmark indices displayed on Market Overview. */
export const CORE_INDICES = [
  { symbol: "NIFTY", name: "NIFTY 50" },
  { symbol: "BANKNIFTY", name: "NIFTY BANK" },
  { symbol: "SENSEX", name: "BSE SENSEX" },
  { symbol: "INDIAVIX", name: "INDIA VIX" },
] as const;

/** Upstox instrument keys for benchmark indices. */
export const UPSTOX_INDEX_KEYS: Record<string, string> = {
  NIFTY: "NSE_INDEX|Nifty 50",
  BANKNIFTY: "NSE_INDEX|Nifty Bank",
  SENSEX: "BSE_INDEX|SENSEX",
  INDIAVIX: "NSE_INDEX|India VIX",
};

/** FYERS symbol keys for benchmark indices. */
export const FYERS_INDEX_SYMBOLS: Record<string, string> = {
  NIFTY: "NSE:NIFTY50-INDEX",
  BANKNIFTY: "NSE:NIFTYBANK-INDEX",
  SENSEX: "BSE:SENSEX-INDEX",
  INDIAVIX: "NSE:INDIAVIX-INDEX",
};

/** DhanHQ numeric security IDs for benchmark indices (IDX_I segment). */
export const DHAN_INDEX_SECURITY_IDS: Record<string, number> = {
  NIFTY: 13,
  BANKNIFTY: 25,
  SENSEX: 51,
  INDIAVIX: 21,
};
