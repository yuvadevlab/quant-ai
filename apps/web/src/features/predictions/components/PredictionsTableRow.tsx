"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionsTableRow.tsx
 * @description Clickable prediction row showing hybrid contract metadata, reminders, action side, and move %.
 */

import { QuantBadgeVariant } from "@quant-ai/shared-types";
import { QuantBadge, TableCell, TableRow } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { formatHybridContract, formatOptionAction } from "../format-action";
import { formatPredictionStatus, getPredictionStatusVariant } from "../format-status";
import {
  computeSetupScore,
  evaluatePositionReminder,
  ReminderSeverity,
} from "../position-insights";

export interface PredictionItem {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly direction: string;
  readonly horizon: string;
  readonly status: string;
  readonly strategyName: string;
  readonly strategyVersion: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly moveFromEntryPct: number | null;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly riskReward: number;
  readonly publishedAt: string;
  readonly freshness: string;
}

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return UI_COPY.dataStatus.unavailable;
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function PredictionsTableRow({
  row,
  onSelect,
}: {
  readonly row: PredictionItem;
  readonly onSelect: (id: string) => void;
}) {
  const moveText =
    row.moveFromEntryPct !== null
      ? `${row.moveFromEntryPct >= 0 ? "+" : ""}${row.moveFromEntryPct.toFixed(2)}%`
      : UI_COPY.dataStatus.unavailable;
  const moveClass =
    row.moveFromEntryPct === null || row.moveFromEntryPct === 0
      ? "qa-value-neutral"
      : row.moveFromEntryPct > 0
        ? "qa-value-positive"
        : "qa-value-negative";
  const contract = formatHybridContract(row.symbol, row.name);
  const reminder = evaluatePositionReminder(row);
  const setupScore = computeSetupScore(row);
  const reminderClass =
    reminder?.severity === ReminderSeverity.CRITICAL
      ? "qa-reminder-critical"
      : reminder?.severity === ReminderSeverity.WARNING
        ? "qa-reminder-warning"
        : reminder?.severity === ReminderSeverity.POSITIVE
          ? "qa-reminder-positive"
          : "qa-reminder-info";

  return (
    <TableRow className="qa-table-row-clickable" onClick={() => onSelect(row.id)}>
      <TableCell>
        <div className="qa-contract-cell">
          <span className="qa-contract-primary">{contract.primary}</span>
          {contract.subtext ? (
            <span className="qa-contract-sub">
              {contract.subtext} · Score {setupScore.score}/100
            </span>
          ) : null}
          {reminder ? (
            <span className={`qa-reminder-pill ${reminderClass}`}>
              {reminder.badge}
              {reminder.countdown ? ` · ${reminder.countdown}` : ""}
            </span>
          ) : null}
        </div>
      </TableCell>
      <TableCell>
        <QuantBadge variant={QuantBadgeVariant.ACCENT}>
          {formatOptionAction(row.symbol, row.direction)}
        </QuantBadge>
      </TableCell>
      <TableCell>{formatPrice(row.suggestedEntry)}</TableCell>
      <TableCell>{formatPrice(row.currentPrice)}</TableCell>
      <TableCell className={moveClass}>{moveText}</TableCell>
      <TableCell>{formatPrice(row.stopLoss)}</TableCell>
      <TableCell>{formatPrice(row.targets[0] ?? null)}</TableCell>
      <TableCell>
        <QuantBadge variant={getPredictionStatusVariant(row.status)}>
          {formatPredictionStatus(row.status)}
        </QuantBadge>
      </TableCell>
    </TableRow>
  );
}
