/**
 * @file apps/api/src/modules/predictions/predictions.engine-client.ts
 * @description HTTP helpers calling quant-engine scanner and option re-pricing endpoints.
 */

import {
  CONTENT_TYPE_JSON,
  DEFAULT_HTTP_TIMEOUTS,
  DEFAULT_SERVICE_URLS,
  HttpHeaderKey,
  QuantEngineRoute,
} from "@quant-ai/shared-types";
import type { EstimatedOptionQuote, ScannerSetup } from "./predictions.types";

function engineBaseUrl(): string {
  return (process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE).replace(/\/+$/, "");
}

export async function fetchScannerSetups(): Promise<readonly ScannerSetup[]> {
  const res = await fetch(`${engineBaseUrl()}${QuantEngineRoute.SCAN}`, {
    method: "POST",
    headers: { [HttpHeaderKey.CONTENT_TYPE]: CONTENT_TYPE_JSON },
    body: JSON.stringify({ min_risk_reward: 1.5, max_calls: 6 }),
    signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.QUANT_SCAN_MS),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { setups?: ScannerSetup[] };
  return Array.isArray(data.setups) ? data.setups : [];
}

export async function fetchEstimatedOptionPrices(
  contracts: readonly { readonly symbol: string; readonly expiry: string }[],
): Promise<Record<string, EstimatedOptionQuote>> {
  if (contracts.length === 0) return {};
  try {
    const res = await fetch(`${engineBaseUrl()}${QuantEngineRoute.ESTIMATE_OPTION_PRICES}`, {
      method: "POST",
      headers: { [HttpHeaderKey.CONTENT_TYPE]: CONTENT_TYPE_JSON },
      body: JSON.stringify({ contracts }),
      signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.QUANT_REPRICE_MS),
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      estimates?: Record<string, EstimatedOptionQuote>;
    };
    return data.estimates ?? {};
  } catch {
    return {};
  }
}
