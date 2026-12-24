/**
 * @file apps/web/src/features/shell/live-status-display.ts
 * @description Maps live service state to shared badge copy and severity.
 */

import { DataFreshness, QuantBadgeVariant } from "@quant-ai/shared-types";
import type { LiveSystemStatus } from "@/lib/use-live-status";
import { UI_COPY } from "@/lib/ui-copy";

/** Resolves the topbar label and color for API and market-feed status. */
export function getLiveStatusDisplay(
  status: Pick<LiveSystemStatus, "loading" | "apiReachable" | "freshness">,
): { readonly label: string; readonly variant: QuantBadgeVariant } {
  if (status.loading) {
    return { label: UI_COPY.liveStatus.checking, variant: QuantBadgeVariant.DEFAULT };
  }
  if (!status.apiReachable) {
    return { label: UI_COPY.liveStatus.apiOffline, variant: QuantBadgeVariant.DANGER };
  }
  if (status.freshness === DataFreshness.UNAVAILABLE) {
    return { label: UI_COPY.liveStatus.providerNotConnected, variant: QuantBadgeVariant.WARNING };
  }
  return {
    label: UI_COPY.freshness[status.freshness],
    variant:
      status.freshness === DataFreshness.LIVE
        ? QuantBadgeVariant.ACCENT
        : QuantBadgeVariant.WARNING,
  };
}
