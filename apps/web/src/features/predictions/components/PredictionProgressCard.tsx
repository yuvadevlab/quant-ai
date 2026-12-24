"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionProgressCard.tsx
 * @description Proportional risk-reward progress bar with aligned Entry label and multi-tier SL/Target ladder.
 */

import { QuantBadgeVariant, RISK_LADDER_OFFSETS, ValueTone } from "@quant-ai/shared-types";
import { Heading, QuantBadge, QuantCard, QuantTable, TableCell, TableRow } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import type { LevelProgressResult } from "../position-insights";

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return UI_COPY.dataStatus.unavailable;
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
  const o = RISK_LADDER_OFFSETS;
  const primaryRisk = Math.max(Math.abs(suggestedEntry - stopLoss), 0.01);
  const clampedEntryPct = Math.max(12, Math.min(88, progress.entryPct));

  const ladderRows = [
    {
      tier: copy.ladderSlTight,
      risk: copy.ladderRiskLow,
      price: suggestedEntry * (1 - o.slTightPct),
      pct: -o.slTightPct * 100,
      rr: `-${(Math.abs(suggestedEntry * o.slTightPct) / primaryRisk).toFixed(2)}R`,
      positive: false,
    },
    {
      tier: copy.ladderSlBalanced,
      risk: copy.ladderRiskMedium,
      price: stopLoss,
      pct: ((stopLoss - suggestedEntry) / Math.max(suggestedEntry, 0.01)) * 100,
      rr: "-1.00R",
      positive: false,
    },
    {
      tier: copy.ladderSlWide,
      risk: copy.ladderRiskHigh,
      price: suggestedEntry * (1 - o.slWidePct),
      pct: -o.slWidePct * 100,
      rr: `-${(Math.abs(suggestedEntry * o.slWidePct) / primaryRisk).toFixed(2)}R`,
      positive: false,
    },
    {
      tier: copy.ladderT1,
      risk: copy.ladderRiskLow,
      price: suggestedEntry * (1 + o.targetSafePct),
      pct: o.targetSafePct * 100,
      rr: `+${((suggestedEntry * o.targetSafePct) / primaryRisk).toFixed(2)}R`,
      positive: true,
    },
    {
      tier: copy.ladderT2,
      risk: copy.ladderRiskMedium,
      price: target1 ?? suggestedEntry * (1 + o.targetPrimaryPct),
      pct:
        (((target1 ?? suggestedEntry * (1 + o.targetPrimaryPct)) - suggestedEntry) /
          Math.max(suggestedEntry, 0.01)) *
        100,
      rr: `+${(Math.abs((target1 ?? suggestedEntry * (1 + o.targetPrimaryPct)) - suggestedEntry) / primaryRisk).toFixed(2)}R`,
      positive: true,
    },
    {
      tier: copy.ladderT3,
      risk: copy.ladderRiskHigh,
      price: suggestedEntry * (1 + o.targetRunnerPct),
      pct: o.targetRunnerPct * 100,
      rr: `+${((suggestedEntry * o.targetRunnerPct) / primaryRisk).toFixed(2)}R`,
      positive: true,
    },
  ];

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
        <span className="qa-level-label-left">
          {copy.progressSlPrefix} {formatPrice(stopLoss)}
        </span>
        <span className="qa-level-label-entry" style={{ left: `${clampedEntryPct.toFixed(1)}%` }}>
          {copy.progressEntryPrefix} {formatPrice(suggestedEntry)}
        </span>
        <span className="qa-level-label-right">
          {copy.progressTargetPrefix} {formatPrice(target1)}
        </span>
      </div>

      <Heading as="h3" size="h4" className="qa-account-name">
        {copy.ladderHeading}
      </Heading>
      <QuantTable headers={copy.ladderHeaders}>
        {ladderRows.map((row) => (
          <TableRow key={row.tier}>
            <TableCell>{row.tier}</TableCell>
            <TableCell>
              <QuantBadge
                variant={row.risk === copy.ladderRiskMedium ? QuantBadgeVariant.ACCENT : undefined}
              >
                {row.risk}
              </QuantBadge>
            </TableCell>
            <TableCell>₹{formatPrice(row.price)}</TableCell>
            <TableCell className={row.positive ? "qa-value-positive" : "qa-value-negative"}>
              {row.pct >= 0 ? "+" : ""}
              {row.pct.toFixed(1)}%
            </TableCell>
            <TableCell className={row.positive ? "qa-value-positive" : "qa-value-negative"}>
              {row.rr}
            </TableCell>
          </TableRow>
        ))}
      </QuantTable>
    </QuantCard>
  );
}
