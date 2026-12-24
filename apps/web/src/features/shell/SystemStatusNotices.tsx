/**
 * @file apps/web/src/features/shell/SystemStatusNotices.tsx
 * @description App-wide API and market-feed status notices.
 */

import { DataFreshness, QuantBadgeVariant } from "@quant-ai/shared-types";
import { QuantBadge, QuantButton, QuantNotice } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

/** Displays a retryable API error or the current market-feed warning. */
export function SystemStatusNotices({
  loading,
  apiReachable,
  freshness,
}: {
  readonly loading: boolean;
  readonly apiReachable: boolean;
  readonly freshness: DataFreshness;
}) {
  if (loading) return null;
  if (apiReachable && freshness !== DataFreshness.UNAVAILABLE) return null;

  if (!apiReachable) {
    return (
      <QuantNotice
        message={UI_COPY.liveStatus.apiOfflineNotice}
        role="alert"
        severity="error"
        trailing={
          <QuantButton variant="outline" onClick={() => window.location.reload()}>
            {UI_COPY.liveStatus.retryConnection}
          </QuantButton>
        }
      />
    );
  }

  return (
    <QuantNotice
      message={UI_COPY.liveAnalysis.providerNotice}
      severity="warning"
      trailing={
        <QuantBadge variant={QuantBadgeVariant.WARNING}>
          {UI_COPY.liveStatus.providerNotConnected}
        </QuantBadge>
      }
    />
  );
}
