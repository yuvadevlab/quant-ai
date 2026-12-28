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
  Alert,
  Box,
  Heading,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantCardGrid,
  QuantPageHeader,
  Stack,
  Text,
} from "@quant-ai/ui";
import { formatPredictionGeneratedAt } from "@/features/predictions/format-generated-at";
import { PageGuideButton } from "@/features/shared";
import { IndexChartCard } from "@/features/overview";
import { PREDICTION_DETAIL_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { formatHybridContract } from "../format-action";
import {
  computeBreakeven,
  computeLevelProgress,
  computeSetupScore,
  evaluatePositionReminder,
  parseContractMeta,
  ReminderSeverity,
} from "../position-insights";
import { PredictionContractChart, type ContractPricePoint } from "./PredictionContractChart";
import { PredictionLtpForm } from "./PredictionLtpForm";
import { PredictionProgressCard } from "./PredictionProgressCard";
import { PredictionResources, type PredictionResourceItem } from "./PredictionResources";
import { PredictionStatusBadges } from "./PredictionStatusBadges";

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
  readonly priceHistory?: readonly ContractPricePoint[];
}

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return UI_COPY.dataStatus.unavailable;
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
  const reminderBadgeVariant =
    reminder?.severity === ReminderSeverity.CRITICAL
      ? QuantBadgeVariant.DANGER
      : reminder?.severity === ReminderSeverity.WARNING
        ? QuantBadgeVariant.WARNING
        : reminder?.severity === ReminderSeverity.POSITIVE
          ? QuantBadgeVariant.SUCCESS
          : QuantBadgeVariant.INFO;

  return (
    <>
      <Box className="qa-row-actions">
        <QuantButton variant="outline" size="sm" asChild>
          <Link href={AppRoute.PREDICTIONS}>
            <ArrowLeft size={14} aria-hidden="true" />
            <Text as="span">{copy.backToPredictions}</Text>
          </Link>
        </QuantButton>
      </Box>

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
          <Text variant="body-sm" color="muted">
            {copy.detail.generatedAtLabel}: {formatPredictionGeneratedAt(item.publishedAt)}
          </Text>

          {reminder ? (
            <Alert className={`qa-reminder-banner ${reminderClass}`} role="status">
              <Box className="qa-reminder-banner-main">
                <QuantBadge variant={reminderBadgeVariant}>{reminder.badge}</QuantBadge>
                <Text as="span">{reminder.message}</Text>
              </Box>
              {reminder.countdown ? (
                <Text as="strong" weight="semibold">
                  {reminder.countdown}
                </Text>
              ) : null}
            </Alert>
          ) : null}

          <PredictionStatusBadges
            symbol={item.symbol}
            direction={item.direction}
            expirySubtext={contract.subtext}
            status={item.status}
            setupScore={setupScore}
            freshness={item.freshness}
            riskReward={item.riskReward}
            moveFromEntryPct={item.moveFromEntryPct}
          />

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
              value={breakeven !== null ? formatPrice(breakeven) : UI_COPY.dataStatus.unavailable}
            />
            <QuantCard
              label={copy.detail.dteLabel}
              value={
                meta.daysToExpiry !== null
                  ? meta.daysToExpiry <= 0
                    ? "0d (Today)"
                    : `${meta.daysToExpiry}d`
                  : UI_COPY.dataStatus.unavailable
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

          <PredictionContractChart
            title={contract.primary}
            freshness={item.freshness}
            suggestedEntry={item.suggestedEntry}
            currentPrice={item.currentPrice}
            stopLoss={item.stopLoss}
            target1={item.targets[0] ?? null}
            publishedAt={item.publishedAt}
            priceHistory={item.priceHistory ?? []}
          />

          <IndexChartCard defaultSymbol={meta.index} lockSymbol />

          <Stack className="qa-stack">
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
          </Stack>

          <PredictionResources resources={item.resources} />
        </>
      )}
    </>
  );
}
