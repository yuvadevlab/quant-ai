/**
 * @file apps/api/src/modules/predictions/predictions.tracking.util.ts
 * @description Pure deterministic helpers for prediction price tracking, lifecycle transitions, and performance rollups.
 */

import {
  CallHorizon,
  PredictionEventType,
  PredictionStatus,
  TradeDirection,
  TradeOutcome,
} from "@quant-ai/database";
import type { PerformanceSummaryResponse } from "@quant-ai/shared-types";

export interface TrackingEvalInput {
  readonly direction: TradeDirection;
  readonly status: PredictionStatus;
  readonly suggestedEntry: number;
  readonly stopLoss: number;
  readonly targetsJson: unknown;
  readonly maxFavorablePct: number | null;
  readonly maxAdversePct: number | null;
  readonly nextPrice: number;
  readonly triggerMinMovePct?: number;
  readonly horizon?: CallHorizon;
  readonly publishedAt?: Date;
  readonly now?: Date;
}

const IST_OFFSET_MS = 330 * 60 * 1000;

function isIntradaySessionExpired(publishedAt: Date, now: Date): boolean {
  const pubIst = new Date(publishedAt.getTime() + IST_OFFSET_MS);
  const nowIst = new Date(now.getTime() + IST_OFFSET_MS);
  const pubDay = pubIst.toISOString().slice(0, 10);
  const nowDay = nowIst.toISOString().slice(0, 10);
  if (nowDay > pubDay) return true;
  if (nowDay === pubDay) {
    const minutes = nowIst.getUTCHours() * 60 + nowIst.getUTCMinutes();
    return minutes >= 15 * 60 + 20;
  }
  return false;
}

export interface TrackingEvalResult {
  readonly ltp: number;
  readonly moveFromEntryPct: number;
  readonly maxFavorablePct: number;
  readonly maxAdversePct: number;
  readonly nextStatus: PredictionStatus;
  readonly statusEvent: PredictionEventType | null;
  readonly netR: number;
  readonly outcome: TradeOutcome;
  readonly isClosed: boolean;
}

export function evaluatePriceTracking(input: TrackingEvalInput): TrackingEvalResult {
  const ltp = Number(input.nextPrice.toFixed(2));
  const entry = input.suggestedEntry;
  const sl = input.stopLoss;
  const isLong = input.direction === TradeDirection.LONG;
  const targets = Array.isArray(input.targetsJson)
    ? (input.targetsJson as number[]).map(Number)
    : [];
  const target1 = targets[0] ?? (isLong ? entry * 1.5 : entry * 0.5);

  const movePct = isLong
    ? ((ltp - entry) / Math.max(entry, 0.01)) * 100
    : ((entry - ltp) / Math.max(entry, 0.01)) * 100;
  const moveFromEntryPct = Number(movePct.toFixed(4));

  const prevFav = input.maxFavorablePct ?? 0;
  const prevAdv = input.maxAdversePct ?? 0;
  const maxFavorablePct = Math.max(prevFav, moveFromEntryPct);
  const maxAdversePct = Math.min(prevAdv, moveFromEntryPct);

  let nextStatus = input.status;
  let statusEvent: PredictionEventType | null = null;
  const minMove = input.triggerMinMovePct ?? 0;

  const isActive =
    input.status === PredictionStatus.PUBLISHED || input.status === PredictionStatus.TRIGGERED;
  // Trailing breakeven lock: once a setup reaches +20% favorable move, raise effective stop to +2% above entry.
  const trailingBreakevenActive = maxFavorablePct >= 20;
  const effectiveStop = trailingBreakevenActive
    ? isLong
      ? Math.max(sl, entry * 1.02)
      : Math.min(sl, entry * 0.98)
    : sl;

  if (isActive) {
    if ((isLong && ltp >= target1) || (!isLong && ltp <= target1)) {
      nextStatus = PredictionStatus.TARGET_HIT;
      statusEvent = PredictionEventType.TARGET_HIT;
    } else if ((isLong && ltp <= effectiveStop) || (!isLong && ltp >= effectiveStop)) {
      nextStatus = trailingBreakevenActive ? PredictionStatus.EXPIRED : PredictionStatus.STOP_HIT;
      statusEvent = trailingBreakevenActive
        ? PredictionEventType.EXPIRED
        : PredictionEventType.STOP_HIT;
    } else if (
      input.horizon === CallHorizon.INTRADAY &&
      input.publishedAt &&
      isIntradaySessionExpired(input.publishedAt, input.now ?? new Date())
    ) {
      nextStatus = PredictionStatus.EXPIRED;
      statusEvent = PredictionEventType.EXPIRED;
    } else if (
      input.status === PredictionStatus.PUBLISHED &&
      Math.abs(moveFromEntryPct) >= minMove
    ) {
      nextStatus = PredictionStatus.TRIGGERED;
      statusEvent = PredictionEventType.TRIGGERED;
    }
  }

  const risk = Math.max(Math.abs(entry - sl), 0.01);
  const pnl = isLong ? ltp - entry : entry - ltp;
  const netR = Number((pnl / risk).toFixed(4));
  const isClosed =
    nextStatus === PredictionStatus.TARGET_HIT ||
    nextStatus === PredictionStatus.STOP_HIT ||
    nextStatus === PredictionStatus.EXPIRED;
  const outcome =
    nextStatus === PredictionStatus.TARGET_HIT
      ? TradeOutcome.TARGET_HIT
      : nextStatus === PredictionStatus.STOP_HIT
        ? TradeOutcome.STOP_HIT
        : nextStatus === PredictionStatus.EXPIRED
          ? TradeOutcome.TIME_EXIT
          : TradeOutcome.OPEN;

  return {
    ltp,
    moveFromEntryPct,
    maxFavorablePct,
    maxAdversePct,
    nextStatus,
    statusEvent,
    netR,
    outcome,
    isClosed,
  };
}

export function computePerformanceRollup(
  predictions: readonly { readonly status: PredictionStatus }[],
  closedTrades: readonly { readonly netR: unknown }[],
): PerformanceSummaryResponse {
  const totalPublished = predictions.length;
  const triggered = predictions.filter((p) => p.status !== PredictionStatus.PUBLISHED).length;
  const expired = predictions.filter((p) => p.status === PredictionStatus.EXPIRED).length;

  const rValues = closedTrades
    .map((t) => (t.netR !== null ? Number(t.netR) : 0))
    .filter((v) => Number.isFinite(v));

  const wins = rValues.filter((r) => r > 0);
  const losses = rValues.filter((r) => r < 0);
  const grossWin = wins.reduce((a, b) => a + b, 0);
  const grossLoss = Math.abs(losses.reduce((a, b) => a + b, 0));

  let peak = 0;
  let equity = 0;
  let maxDrawdown = 0;
  for (const r of rValues) {
    equity += r;
    if (equity > peak) peak = equity;
    const dd = peak - equity;
    if (dd > maxDrawdown) maxDrawdown = dd;
  }

  return {
    opportunityMetrics: {
      totalPublished,
      triggered,
      missedEntryRate: totalPublished > 0 ? Number((expired / totalPublished).toFixed(4)) : null,
    },
    tradeMetrics: {
      closedTrades: closedTrades.length,
      winRate: rValues.length > 0 ? Number((wins.length / rValues.length).toFixed(4)) : null,
      avgR:
        rValues.length > 0
          ? Number((rValues.reduce((a, b) => a + b, 0) / rValues.length).toFixed(2))
          : null,
      profitFactor: grossLoss > 0 ? Number((grossWin / grossLoss).toFixed(2)) : null,
      maxDrawdownR: rValues.length > 0 ? Number(maxDrawdown.toFixed(2)) : null,
    },
  };
}
