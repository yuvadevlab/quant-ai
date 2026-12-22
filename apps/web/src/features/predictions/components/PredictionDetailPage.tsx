"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionDetailPage.tsx
 * @description Dedicated detail page for a single immutable prediction with levels, reasoning, and linked evidence.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  ApiRoute,
  AppRoute,
  DEFAULT_SERVICE_URLS,
  QuantBadgeVariant,
  ValueTone,
} from "@quant-ai/shared-types";
import {
  Heading,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantCardGrid,
  QuantPageHeader,
  Text,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { PREDICTION_DETAIL_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { formatHybridContract, formatOptionAction } from "../format-action";
import {
  computeBreakeven,
  computeLevelProgress,
  computeSetupScore,
  evaluatePositionReminder,
  parseContractMeta,
  ReminderSeverity,
} from "../position-insights";
import { PredictionLtpForm } from "./PredictionLtpForm";
import { PredictionProgressCard } from "./PredictionProgressCard";
import { PredictionResources, type PredictionResourceItem } from "./PredictionResources";

interface PredictionDetail {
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
  readonly reasoning: string;
  readonly invalidationConditions: string;
  readonly confidenceMethodology: string;
  readonly publishedAt: string;
  readonly freshness: string;
  readonly resources: readonly PredictionResourceItem[];
}

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function PredictionDetailPage({ id }: { readonly id: string }) {
  const copy = UI_COPY.predictions;
  const [item, setItem] = useState<PredictionDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(/\/+$/, "");

  useEffect(() => {
    let active = true;
    fetch(`${apiBase}${ApiRoute.PREDICTIONS}/${encodeURIComponent(id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PredictionDetail | null) => {
        if (!active) return;
        setItem(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setItem(null);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiBase, id]);

  const contract = item ? formatHybridContract(item.symbol, item.name) : null;
  const meta = item ? parseContractMeta(item.symbol, item.name) : null;
  const breakeven = item ? computeBreakeven(item.symbol, item.suggestedEntry) : null;
  const setupScore = item ? computeSetupScore(item) : null;
  const reminder = item ? evaluatePositionReminder(item) : null;
  const progress = item
    ? computeLevelProgress(
        item.suggestedEntry,
        item.currentPrice,
        item.stopLoss,
        item.targets[0],
        item.direction,
      )
    : null;
  const reminderClass =
    reminder?.severity === ReminderSeverity.CRITICAL
      ? "qa-reminder-critical"
      : reminder?.severity === ReminderSeverity.WARNING
        ? "qa-reminder-warning"
        : reminder?.severity === ReminderSeverity.POSITIVE
          ? "qa-reminder-positive"
          : "qa-reminder-info";

  return (
    <>
      <div className="qa-row-actions">
        <QuantButton variant="outline" size="sm" asChild>
          <Link href={AppRoute.PREDICTIONS}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{copy.backToPredictions}</span>
          </Link>
        </QuantButton>
      </div>

      {loading ? (
        <Text variant="body-sm" color="muted">
          {copy.detailLoading}
        </Text>
      ) : !item || !contract || !meta || !setupScore ? (
        <QuantCard>
          <Text variant="body-sm" color="muted">
            {copy.detailNotFound}
          </Text>
        </QuantCard>
      ) : (
        <>
          <QuantPageHeader
            title={contract.primary}
            subtitle={`${item.strategyName} · v${item.strategyVersion} · ${item.confidenceMethodology}`}
            action={<PageGuideButton guide={PREDICTION_DETAIL_GUIDE} />}
          />

          {reminder ? (
            <div className={`qa-reminder-banner ${reminderClass}`} role="status">
              <div className="qa-reminder-banner-main">
                <span className={`qa-reminder-pill ${reminderClass}`}>{reminder.badge}</span>
                <span>{reminder.message}</span>
              </div>
              {reminder.countdown ? <strong>{reminder.countdown}</strong> : null}
            </div>
          ) : null}

          <div className="qa-row-actions">
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {formatOptionAction(item.symbol, item.direction)}
            </QuantBadge>
            {contract.subtext ? (
              <QuantBadge>
                {copy.detail.expiryLabel}: {contract.subtext}
              </QuantBadge>
            ) : null}
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>{item.status}</QuantBadge>
            <QuantBadge>
              {copy.detail.setupScoreLabel}:{" "}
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
              {copy.detail.freshnessLabel}: {item.freshness}
            </QuantBadge>
            <QuantBadge>
              {copy.detail.riskRewardLabel}: {item.riskReward}R
            </QuantBadge>
            <QuantBadge>
              {copy.detail.moveLabel}:{" "}
              <span
                className={
                  item.moveFromEntryPct === null || item.moveFromEntryPct === 0
                    ? "qa-value-neutral"
                    : item.moveFromEntryPct > 0
                      ? "qa-value-positive"
                      : "qa-value-negative"
                }
              >
                {item.moveFromEntryPct !== null
                  ? `${item.moveFromEntryPct >= 0 ? "+" : ""}${item.moveFromEntryPct.toFixed(2)}%`
                  : "—"}
              </span>
            </QuantBadge>
          </div>

          <QuantCardGrid>
            <QuantCard label={copy.detail.entryLabel} value={formatPrice(item.suggestedEntry)} />
            <QuantCard label={copy.detail.currentLabel} value={formatPrice(item.currentPrice)} />
            <QuantCard label={copy.detail.stopLossLabel} value={formatPrice(item.stopLoss)} />
            <QuantCard
              label={copy.detail.targetsLabel}
              value={item.targets.map(formatPrice).join(" / ")}
            />
            <QuantCard
              label={copy.detail.breakevenLabel}
              value={breakeven !== null ? formatPrice(breakeven) : "—"}
            />
            <QuantCard
              label={copy.detail.dteLabel}
              value={
                meta.daysToExpiry !== null
                  ? meta.daysToExpiry <= 0
                    ? "0d (Today)"
                    : `${meta.daysToExpiry}d`
                  : "—"
              }
              valueTone={
                meta.daysToExpiry !== null && meta.daysToExpiry <= 1
                  ? ValueTone.NEGATIVE
                  : undefined
              }
            />
          </QuantCardGrid>

          {progress ? (
            <PredictionProgressCard
              progress={progress}
              stopLoss={item.stopLoss}
              suggestedEntry={item.suggestedEntry}
              target1={item.targets[0] ?? null}
            />
          ) : null}

          <PredictionLtpForm<PredictionDetail> id={id} apiBase={apiBase} onUpdated={setItem} />

          <section className="qa-stack">
            <QuantCard>
              <Heading as="h2" size="h4" className="qa-account-name">
                {copy.detail.reasoningHeading}
              </Heading>
              <Text className="qa-guide-text">{item.reasoning}</Text>
            </QuantCard>

            <QuantCard>
              <Heading as="h2" size="h4" className="qa-account-name">
                {copy.detail.invalidationHeading}
              </Heading>
              <Text className="qa-guide-text">{item.invalidationConditions}</Text>
            </QuantCard>
          </section>

          <PredictionResources resources={item.resources} />
        </>
      )}
    </>
  );
}
