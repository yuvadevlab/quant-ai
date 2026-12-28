"use client";

/**
 * @file apps/web/src/features/shell/LiveStatusControls.tsx
 * @description Opt-in Live stream toggle and manual refresh controls for the QuantAI topbar.
 */

import { Radio, RefreshCw } from "lucide-react";
import { QuantButton } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useLiveData } from "@/providers";

export function LiveStatusControls() {
  const { liveEnabled, isRefreshing, toggleLive, refreshNow } = useLiveData();

  return (
    <>
      <QuantButton
        type="button"
        variant={liveEnabled ? "default" : "outline"}
        size="sm"
        onClick={toggleLive}
        aria-pressed={liveEnabled}
        aria-label={UI_COPY.topbar.liveToggleAria}
      >
        <Radio size={13} aria-hidden="true" />
        {liveEnabled ? UI_COPY.topbar.liveOnLabel : UI_COPY.topbar.liveOffLabel}
      </QuantButton>
      <QuantButton
        type="button"
        variant="outline"
        size="sm"
        onClick={() => void refreshNow()}
        disabled={isRefreshing}
        aria-label={UI_COPY.topbar.refreshAria}
      >
        <RefreshCw size={13} aria-hidden="true" />
        {isRefreshing ? UI_COPY.topbar.refreshingLabel : UI_COPY.topbar.refreshLabel}
      </QuantButton>
    </>
  );
}
