/**
 * @file apps/api/src/modules/predictions/predictions.engine-client.ts
 * @description HTTP helpers calling quant-engine scanner and option re-pricing endpoints with cold-start retry.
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

async function postEngineWithRetry(
  path: string,
  payload: unknown,
  timeoutMs: number,
): Promise<Response | null> {
  const url = `${engineBaseUrl()}${path}`;
  const body = JSON.stringify(payload);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { [HttpHeaderKey.CONTENT_TYPE]: CONTENT_TYPE_JSON },
        body,
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.ok || attempt === 1) return res;
    } catch {
      if (attempt === 1) return null;
    }
  }
  return null;
}

export async function fetchScannerSetups(): Promise<readonly ScannerSetup[]> {
  const res = await postEngineWithRetry(
    QuantEngineRoute.SCAN,
    { min_risk_reward: 1.5, max_calls: 6 },
    DEFAULT_HTTP_TIMEOUTS.QUANT_SCAN_MS,
  );
  if (!res || !res.ok) return [];
  const data = (await res.json()) as { setups?: ScannerSetup[] };
  return Array.isArray(data.setups) ? data.setups : [];
}

export async function fetchEstimatedOptionPrices(
  contracts: readonly { readonly symbol: string; readonly expiry: string }[],
): Promise<Record<string, EstimatedOptionQuote>> {
  if (contracts.length === 0) return {};
  const res = await postEngineWithRetry(
    QuantEngineRoute.ESTIMATE_OPTION_PRICES,
    { contracts },
    DEFAULT_HTTP_TIMEOUTS.QUANT_REPRICE_MS,
  );
  if (!res || !res.ok) return {};
  const data = (await res.json()) as {
    estimates?: Record<string, EstimatedOptionQuote>;
  };
  return data.estimates ?? {};
}
