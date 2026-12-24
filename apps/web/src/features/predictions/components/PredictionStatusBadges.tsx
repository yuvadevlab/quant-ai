"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionStatusBadges.tsx
 * @description Action, expiry, status, setup score, pricing basis, risk-reward, and move badge strip for a prediction detail page.
 */

import { QuantBadgeVariant, ValueTone } from "@quant-ai/shared-types";
import { QuantBadge } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { formatOptionAction } from "../format-action";
import { formatPredictionStatus, getPredictionStatusVariant } from "../format-status";
import type { SetupScoreResult } from "../position-insights";

export interface PredictionStatusBadgesProps {
  readonly symbol: string;
  readonly direction: string;
  readonly expirySubtext: string | null;
  readonly status: string;
  readonly setupScore: SetupScoreResult;
  readonly freshness: string;
  readonly riskReward: number;
  readonly moveFromEntryPct: number | null;
}

export function PredictionStatusBadges({
  symbol,
  direction,
  expirySubtext,
  status,
  setupScore,
  freshness,
  riskReward,
  moveFromEntryPct,
}: PredictionStatusBadgesProps) {
  const copy = UI_COPY.predictions.detail;

  return (
    <div className="qa-row-actions">
      <QuantBadge variant={QuantBadgeVariant.ACCENT}>
        {formatOptionAction(symbol, direction)}
      </QuantBadge>
      {expirySubtext ? (
        <QuantBadge>
          {copy.expiryLabel}: {expirySubtext}
        </QuantBadge>
      ) : null}
      <QuantBadge variant={getPredictionStatusVariant(status)}>
        {formatPredictionStatus(status)}
      </QuantBadge>
      <QuantBadge>
        {copy.setupScoreLabel}:{" "}
        <span
          className={
            setupScore.tone === ValueTone.POSITIVE
              ? "qa-value-positive"
              : setupScore.tone === ValueTone.NEGATIVE
                ? "qa-value-negative"
                : "qa-value-neutral"
          }
        >
          {setupScore.score}/100 · {setupScore.tier}
        </span>
      </QuantBadge>
      <QuantBadge>
        {copy.freshnessLabel}: {freshness}
      </QuantBadge>
      <QuantBadge>
        {copy.riskRewardLabel}: {riskReward}R
      </QuantBadge>
      <QuantBadge>
        {copy.moveLabel}:{" "}
        <span
          className={
            moveFromEntryPct === null || moveFromEntryPct === 0
              ? "qa-value-neutral"
              : moveFromEntryPct > 0
                ? "qa-value-positive"
                : "qa-value-negative"
          }
        >
          {moveFromEntryPct !== null
            ? `${moveFromEntryPct >= 0 ? "+" : ""}${moveFromEntryPct.toFixed(2)}%`
            : UI_COPY.dataStatus.unavailable}
        </span>
      </QuantBadge>
    </div>
  );
}
