/**
 * @file apps/web/src/features/predictions/components/predictions-columns.tsx
 * @description QuantDataTable column definitions matching FinAI's transaction ledger design.
 */

import { QuantBadgeVariant } from "@quant-ai/shared-types";
import { QuantBadge, type QuantColumn } from "@quant-ai/ui";
import { formatPredictionGeneratedAt } from "@/features/predictions/format-generated-at";
import { UI_COPY } from "@/lib/ui-copy";
import { formatHybridContract, formatOptionAction } from "../format-action";
import { formatPredictionStatus, getPredictionStatusVariant } from "../format-status";
import {
  computeSetupScore,
  evaluatePositionReminder,
  ReminderSeverity,
} from "../position-insights";
import type { PredictionItem } from "./PredictionsTableRow";

export type PredictionTableRow = PredictionItem & Record<string, unknown>;

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return UI_COPY.dataStatus.unavailable;
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function buildPredictionColumns(
  headers: readonly string[],
): QuantColumn<PredictionTableRow>[] {
  return [
    {
      header: headers[0] ?? "Contract",
      accessor: (row) => {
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
          <div className="qa-contract-cell">
            <span className="qa-contract-primary">{contract.primary}</span>
            {contract.subtext ? (
              <span className="qa-contract-sub">
                {contract.subtext} · Score {setupScore.score}/100
              </span>
            ) : null}
            <time className="qa-contract-sub" dateTime={row.publishedAt}>
              {UI_COPY.predictions.detail.generatedAtLabel}:{" "}
              {formatPredictionGeneratedAt(row.publishedAt)}
            </time>
            {reminder ? (
              <span className={`qa-reminder-pill ${reminderClass}`}>
                {reminder.badge}
                {reminder.countdown ? ` · ${reminder.countdown}` : ""}
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      header: headers[1] ?? "Action",
      accessor: (row) => (
        <QuantBadge variant={QuantBadgeVariant.ACCENT}>
          {formatOptionAction(row.symbol, row.direction)}
        </QuantBadge>
      ),
    },
    {
      header: headers[2] ?? "Entry",
      className: "qa-dt-cell--right qa-dt-cell--number",
      accessor: (row) => formatPrice(row.suggestedEntry),
    },
    {
      header: headers[3] ?? "Current",
      className: "qa-dt-cell--right qa-dt-cell--number",
      accessor: (row) => formatPrice(row.currentPrice),
    },
    {
      header: headers[4] ?? "Move From Entry",
      className: "qa-dt-cell--right qa-dt-cell--number",
      accessor: (row) => {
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
        return <span className={moveClass}>{moveText}</span>;
      },
    },
    {
      header: headers[5] ?? "SL",
      className: "qa-dt-cell--right qa-dt-cell--number",
      accessor: (row) => formatPrice(row.stopLoss),
    },
    {
      header: headers[6] ?? "T1",
      className: "qa-dt-cell--right qa-dt-cell--number",
      accessor: (row) => formatPrice(row.targets[0] ?? null),
    },
    {
      header: headers[7] ?? "Status",
      accessor: (row) => (
        <QuantBadge variant={getPredictionStatusVariant(row.status)}>
          {formatPredictionStatus(row.status)}
        </QuantBadge>
      ),
    },
  ];
}
