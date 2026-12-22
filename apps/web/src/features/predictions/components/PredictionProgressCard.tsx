"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionProgressCard.tsx
 * @description Visual risk-reward progress bar from Stop-Loss through Entry to Target 1.
 */

import { ValueTone } from "@quant-ai/shared-types";
import { Heading, QuantCard } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import type { LevelProgressResult } from "../position-insights";

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export interface PredictionProgressCardProps {
  readonly progress: LevelProgressResult;
  readonly stopLoss: number;
  readonly suggestedEntry: number;
  readonly target1: number | null;
}

export function PredictionProgressCard({
  progress,
  stopLoss,
  suggestedEntry,
  target1,
}: PredictionProgressCardProps) {
  const copy = UI_COPY.predictions.detail;

  return (
    <QuantCard>
      <Heading as="h2" size="h4" className="qa-account-name">
        {copy.progressHeading}
      </Heading>
      <div className="qa-level-track" aria-hidden="true">
        <div
          className={`qa-level-fill ${
            progress.tone === ValueTone.POSITIVE
              ? "qa-level-fill-positive"
              : progress.tone === ValueTone.NEGATIVE
                ? "qa-level-fill-negative"
                : ""
          }`}
          style={{ width: `${progress.currentPct.toFixed(1)}%` }}
        />
        <div className="qa-level-entry-tick" style={{ left: `${progress.entryPct.toFixed(1)}%` }} />
      </div>
      <div className="qa-level-labels">
        <span>
          {copy.progressSlPrefix} {formatPrice(stopLoss)}
        </span>
        <span>
          {copy.progressEntryPrefix} {formatPrice(suggestedEntry)}
        </span>
        <span>
          {copy.progressTargetPrefix} {formatPrice(target1)}
        </span>
      </div>
    </QuantCard>
  );
}
