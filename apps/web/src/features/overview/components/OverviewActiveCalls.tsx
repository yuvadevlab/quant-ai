"use client";

/**
 * @file apps/web/src/features/overview/components/OverviewActiveCalls.tsx
 * @description Active index option calls grid and urgent reminder banner strip for Live Analysis.
 */

import Link from "next/link";
import { AppRoute, QuantBadgeVariant } from "@quant-ai/shared-types";
import { QuantBadge, QuantCard, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { formatHybridContract, formatOptionAction } from "@/features/predictions/format-action";
import {
  formatPredictionStatus,
  getPredictionStatusVariant,
} from "@/features/predictions/format-status";
import {
  evaluatePositionReminder,
  ReminderSeverity,
} from "@/features/predictions/position-insights";

export interface ActivePredictionCard {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly direction: string;
  readonly status: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly moveFromEntryPct: number | null;
  readonly freshness: string;
  readonly publishedAt: string;
}

function formatNum(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return UI_COPY.dataStatus.unavailable;
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function OverviewAttentionStrip({
  calls,
}: {
  readonly calls: readonly ActivePredictionCard[];
}) {
  const copy = UI_COPY.liveAnalysis;
  const urgentAlerts = calls
    .map((call) => ({ call, reminder: evaluatePositionReminder(call) }))
    .filter(
      (
        entry,
      ): entry is {
        call: ActivePredictionCard;
        reminder: NonNullable<ReturnType<typeof evaluatePositionReminder>>;
      } =>
        entry.reminder !== null &&
        (entry.reminder.severity === ReminderSeverity.CRITICAL ||
          entry.reminder.severity === ReminderSeverity.WARNING),
    );

  if (urgentAlerts.length === 0) return null;

  return (
    <section className="qa-stack">
      <h2 className="qa-section-title">{copy.attentionHeading}</h2>
      {urgentAlerts.map(({ call, reminder }) => {
        const contract = formatHybridContract(call.symbol, call.name);
        const cls =
          reminder.severity === ReminderSeverity.CRITICAL
            ? "qa-reminder-critical"
            : "qa-reminder-warning";
        return (
          <Link key={call.id} href={`${AppRoute.PREDICTIONS}/${call.id}`} className="qa-news-link">
            <div className={`qa-reminder-banner ${cls}`}>
              <div className="qa-reminder-banner-main">
                <span className={`qa-reminder-pill ${cls}`}>{reminder.badge}</span>
                <strong>{contract.primary}</strong>
                <span>{reminder.message}</span>
              </div>
              {reminder.countdown ? <strong>{reminder.countdown}</strong> : null}
            </div>
          </Link>
        );
      })}
    </section>
  );
}

export function OverviewActiveCalls({
  calls,
}: {
  readonly calls: readonly ActivePredictionCard[];
}) {
  const copy = UI_COPY.liveAnalysis;

  return (
    <section className="qa-stack">
      <div className="qa-account-head">
        <h2 className="qa-section-title">{copy.activeCallsHeading}</h2>
        <Link href={AppRoute.PREDICTIONS} className="qa-link-subtle">
          {copy.viewAllCalls}
        </Link>
      </div>
      {calls.length > 0 ? (
        <div className="qa-grid-3">
          {calls.map((call) => {
            const contract = formatHybridContract(call.symbol, call.name);
            return (
              <Link
                key={call.id}
                href={`${AppRoute.PREDICTIONS}/${call.id}`}
                className="qa-news-link"
              >
                <QuantCard
                  label={contract.primary}
                  value={formatNum(call.suggestedEntry)}
                  meta={`${contract.subtext ? `${contract.subtext} · ` : ""}${copy.entryPrefix} · ${copy.stopPrefix} ${formatNum(call.stopLoss)} · ${copy.targetPrefix} ${formatNum(call.targets[0] ?? null)}`}
                >
                  <div className="qa-row-actions">
                    <QuantBadge variant={QuantBadgeVariant.ACCENT}>
                      {formatOptionAction(call.symbol, call.direction)}
                    </QuantBadge>
                    <QuantBadge variant={getPredictionStatusVariant(call.status)}>
                      {formatPredictionStatus(call.status)}
                    </QuantBadge>
                    <span
                      className={
                        call.moveFromEntryPct === null || call.moveFromEntryPct === 0
                          ? "qa-value-neutral"
                          : call.moveFromEntryPct > 0
                            ? "qa-value-positive"
                            : "qa-value-negative"
                      }
                    >
                      {call.moveFromEntryPct !== null
                        ? `${call.moveFromEntryPct >= 0 ? "+" : ""}${call.moveFromEntryPct.toFixed(2)}%`
                        : copy.emptyValue}
                    </span>
                  </div>
                </QuantCard>
              </Link>
            );
          })}
        </div>
      ) : (
        <Text variant="body-sm" color="muted">
          {copy.noActiveCalls}
        </Text>
      )}
    </section>
  );
}
