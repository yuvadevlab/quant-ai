/**
 * @file apps/web/src/features/predictions/position-insights.ts
 * @description Pure deterministic evaluators for expiry/action reminders, breakeven, SL-Target progress, and Setup Score.
 */

import {
  DataFreshness,
  MARKET_SESSION_CONFIG,
  OptionSide,
  PredictionStatus,
  REMINDER_THRESHOLDS,
  SETUP_SCORE_THRESHOLDS,
  SetupScoreTier,
  TradeDirection,
  ValueTone,
} from "@quant-ai/shared-types";
import {
  formatCountdown,
  getIstParts,
  ReminderSeverity,
  type ContractMeta,
  type InsightInput,
  type LevelProgressResult,
  type PositionReminder,
  type SetupScoreResult,
} from "./position-insights.types";

export {
  ReminderSeverity,
  type ContractMeta,
  type InsightInput,
  type LevelProgressResult,
  type PositionReminder,
  type SetupScoreResult,
} from "./position-insights.types";

export function parseContractMeta(
  symbol: string,
  name: string,
  now: Date = new Date(),
): ContractMeta {
  const parts = symbol.trim().split(/\s+/);
  const index = (parts[0] ?? symbol).toUpperCase();
  const parsedStrike = parts[1] ? Number(parts[1]) : NaN;
  const strike = Number.isFinite(parsedStrike) ? parsedStrike : null;
  const rawSide = (parts[2] ?? "").toUpperCase();
  const side =
    rawSide === OptionSide.CALL
      ? OptionSide.CALL
      : rawSide === OptionSide.PUT
        ? OptionSide.PUT
        : null;
  const expiryIso = /\((\d{4}-\d{2}-\d{2})\)/.exec(name)?.[1] ?? null;

  let daysToExpiry: number | null = null;
  let minutesToClose: number | null = null;
  if (expiryIso) {
    const ist = getIstParts(now);
    const todayMs = Date.parse(`${ist.dateIso}T00:00:00Z`);
    const expMs = Date.parse(`${expiryIso}T00:00:00Z`);
    if (Number.isFinite(todayMs) && Number.isFinite(expMs)) {
      daysToExpiry = Math.round((expMs - todayMs) / REMINDER_THRESHOLDS.msPerDay);
      if (daysToExpiry === 0) {
        minutesToClose = Math.max(0, MARKET_SESSION_CONFIG.marketCloseMin - ist.minutesOfDay);
      }
    }
  }
  return { index, strike, side, expiryIso, daysToExpiry, minutesToClose };
}

export function computeBreakeven(symbol: string, entry: number): number | null {
  const parts = symbol.trim().split(/\s+/);
  const strike = parts[1] ? Number(parts[1]) : NaN;
  const side = (parts[2] ?? "").toUpperCase();
  if (!Number.isFinite(strike) || !Number.isFinite(entry)) return null;
  if (side === OptionSide.CALL) return Number((strike + entry).toFixed(2));
  if (side === OptionSide.PUT) return Number((strike - entry).toFixed(2));
  return null;
}

export function computeLevelProgress(
  entry: number,
  current: number | null,
  stopLoss: number,
  target1: number | undefined,
  direction: string,
): LevelProgressResult | null {
  if (target1 === undefined || !Number.isFinite(target1)) return null;
  const isLong = direction.toUpperCase() !== TradeDirection.SHORT;
  const price = current ?? entry;
  const span = isLong ? target1 - stopLoss : stopLoss - target1;
  if (Math.abs(span) < 0.01) return null;

  const rawCurrent = isLong ? (price - stopLoss) / span : (stopLoss - price) / span;
  const rawEntry = isLong ? (entry - stopLoss) / span : (stopLoss - entry) / span;
  const move = isLong ? price - entry : entry - price;
  const tone =
    move > 0.01 ? ValueTone.POSITIVE : move < -0.01 ? ValueTone.NEGATIVE : ValueTone.NEUTRAL;
  return {
    currentPct: Math.max(0, Math.min(100, rawCurrent * 100)),
    entryPct: Math.max(0, Math.min(100, rawEntry * 100)),
    tone,
  };
}

export function computeSetupScore(input: InsightInput, now: Date = new Date()): SetupScoreResult {
  const t = SETUP_SCORE_THRESHOLDS;
  const meta = parseContractMeta(input.symbol, input.name, now);
  const move = input.moveFromEntryPct ?? 0;

  if (input.status === PredictionStatus.TARGET_HIT) {
    return { score: t.targetHitScore, tier: SetupScoreTier.STRONG, tone: ValueTone.POSITIVE };
  }
  if (input.status === PredictionStatus.STOP_HIT || input.status === PredictionStatus.INVALIDATED) {
    return {
      score: t.invalidatedScore,
      tier: SetupScoreTier.WEAKENING,
      tone: ValueTone.NEGATIVE,
    };
  }

  let score = t.base;
  if (move >= t.strongMovePct) score += t.strongMoveBonus;
  else if (move >= t.moderateMovePct) score += t.moderateMoveBonus;
  else if (move >= t.smallMovePct) score += t.smallMoveBonus;
  else if (move <= t.adverseLargePct) score += t.adverseLargePenalty;
  else if (move <= t.adverseModeratePct) score += t.adverseModeratePenalty;
  else if (move <= t.adverseSmallPct) score += t.adverseSmallPenalty;

  if (meta.daysToExpiry !== null) {
    if (meta.daysToExpiry <= 0) score += t.expiryTodayPenalty;
    else if (meta.daysToExpiry === 1) score += t.expiryOneDayPenalty;
    else if (meta.daysToExpiry >= t.longDteMin) score += t.longDteBonus;
    else score += t.normalDteBonus;
  }
  if (input.freshness === DataFreshness.LIVE) score += t.liveFreshnessBonus;

  const clamped = Math.max(t.min, Math.min(t.max, Math.round(score)));
  if (clamped >= t.strongMin) {
    return { score: clamped, tier: SetupScoreTier.STRONG, tone: ValueTone.POSITIVE };
  }
  if (clamped >= t.moderateMin) {
    return { score: clamped, tier: SetupScoreTier.MODERATE, tone: ValueTone.NEUTRAL };
  }
  return { score: clamped, tier: SetupScoreTier.WEAKENING, tone: ValueTone.NEGATIVE };
}

export function evaluatePositionReminder(
  input: InsightInput,
  now: Date = new Date(),
): PositionReminder | null {
  const r = REMINDER_THRESHOLDS;
  const { marketOpenMin, marketCloseMin } = MARKET_SESSION_CONFIG;
  if (
    input.status === PredictionStatus.STOP_HIT ||
    input.status === PredictionStatus.EXPIRED ||
    input.status === PredictionStatus.INVALIDATED
  ) {
    return null;
  }
  const meta = parseContractMeta(input.symbol, input.name, now);
  const ist = getIstParts(now);
  const marketOpen =
    ist.isWeekday && ist.minutesOfDay >= marketOpenMin && ist.minutesOfDay <= marketCloseMin;

  const entry = input.suggestedEntry;
  const current = input.currentPrice ?? entry;
  const move = input.moveFromEntryPct ?? 0;
  const target1 = input.targets[0];
  const isLong = input.direction.toUpperCase() !== TradeDirection.SHORT;

  if (meta.daysToExpiry === 0 && ist.minutesOfDay >= r.expiryExitAlertMin) {
    const expired = ist.minutesOfDay >= marketCloseMin;
    return {
      severity: ReminderSeverity.CRITICAL,
      badge: expired ? "Expired" : "Exit Today · Expiry",
      message: expired
        ? "Passed 15:30 IST expiry close. Avoid carrying expired strikes."
        : "Expires at 15:30 IST today. Theta accelerates rapidly — consider closing if held.",
      countdown: expired ? null : formatCountdown(marketCloseMin - ist.minutesOfDay),
    };
  }
  if (meta.daysToExpiry === 0) {
    return {
      severity: ReminderSeverity.WARNING,
      badge: "Expiry Day",
      message: "Expires today at 15:30 IST. Avoid holding flat positions into afternoon.",
      countdown:
        meta.minutesToClose !== null && meta.minutesToClose > 0
          ? formatCountdown(meta.minutesToClose)
          : null,
    };
  }
  if (
    meta.daysToExpiry !== null &&
    meta.daysToExpiry > 0 &&
    meta.daysToExpiry < r.highThetaDays &&
    move < r.highThetaMovePct
  ) {
    return {
      severity: ReminderSeverity.WARNING,
      badge: "High Theta",
      message: `Only ${meta.daysToExpiry} day left with limited move (${move >= 0 ? "+" : ""}${move.toFixed(1)}%). Time decay hurts flat buyers.`,
      countdown: null,
    };
  }
  const riskDist = Math.abs(entry - input.stopLoss);
  const distToSl = isLong ? current - input.stopLoss : input.stopLoss - current;
  if (riskDist > 0 && distToSl > 0 && distToSl <= riskDist * r.nearStopLossFraction) {
    const pct = Math.round(r.nearStopLossFraction * 100);
    return {
      severity: ReminderSeverity.WARNING,
      badge: "Near Stop-Loss",
      message: `Within ${pct}% of stop-loss. Review exit discipline before invalidation.`,
      countdown: null,
    };
  }
  if (input.status === PredictionStatus.TARGET_HIT) {
    return {
      severity: ReminderSeverity.POSITIVE,
      badge: "Target Hit · Book",
      message: "Target 1 reached. Consider booking profit or trailing stop-loss.",
      countdown: null,
    };
  }
  if (target1 !== undefined) {
    const rewardDist = Math.abs(target1 - entry);
    const progress = isLong ? current - entry : entry - current;
    if (rewardDist > 0 && progress >= rewardDist * r.bookPartialFraction) {
      const pct = Math.round(r.bookPartialFraction * 100);
      return {
        severity: ReminderSeverity.POSITIVE,
        badge: "Book Partial",
        message: `Reached ${pct}%+ of Target 1. Consider locking partial profits.`,
        countdown: null,
      };
    }
  }
  if (input.freshness === DataFreshness.LIVE && marketOpen) {
    const ageMin = (now.getTime() - Date.parse(input.publishedAt)) / r.msPerMinute;
    if (Number.isFinite(ageMin) && ageMin > r.liveStaleAgeMin) {
      return {
        severity: ReminderSeverity.INFO,
        badge: "Update LTP",
        message: "Manual LIVE price is active — update terminal LTP periodically.",
        countdown: null,
      };
    }
  }
  return null;
}
