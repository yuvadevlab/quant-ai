/**
 * @file apps/web/src/features/predictions/format-generated-at.ts
 * @description Formats prediction publication timestamps in the Indian market timezone.
 */

import { MARKET_SESSION_CONFIG } from "@quant-ai/shared-types";
import { UI_COPY } from "@/lib/ui-copy";

/**
 * Formats a prediction's publication timestamp for display as its generation time.
 *
 * @param value - ISO timestamp returned by the prediction ledger
 * @returns Localized date and time in the market timezone, or the unavailable label
 */
export function formatPredictionGeneratedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return UI_COPY.dataStatus.unavailable;
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: MARKET_SESSION_CONFIG.timezone,
  });
}
