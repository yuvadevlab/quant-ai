/**
 * @file apps/web/src/features/predictions/position-insights.types.ts
 * @description Types, enums, and IST clock helpers for deterministic position insights.
 */

import {
  MARKET_SESSION_CONFIG,
  OptionSide,
  SetupScoreTier,
  ValueTone,
} from "@quant-ai/shared-types";

export enum ReminderSeverity {
  CRITICAL = "CRITICAL",
  WARNING = "WARNING",
  POSITIVE = "POSITIVE",
  INFO = "INFO",
}

export interface PositionReminder {
  readonly severity: ReminderSeverity;
  readonly badge: string;
  readonly message: string;
  readonly countdown: string | null;
}

export interface ContractMeta {
  readonly index: string;
  readonly strike: number | null;
  readonly side: OptionSide | null;
  readonly expiryIso: string | null;
  readonly daysToExpiry: number | null;
  readonly minutesToClose: number | null;
}

export interface SetupScoreResult {
  readonly score: number;
  readonly tier: SetupScoreTier;
  readonly tone: ValueTone;
}

export interface LevelProgressResult {
  readonly currentPct: number;
  readonly entryPct: number;
  readonly tone: ValueTone;
}

export interface InsightInput {
  readonly symbol: string;
  readonly name: string;
  readonly direction: string;
  readonly status: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly moveFromEntryPct: number | null;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly freshness: string;
  readonly publishedAt: string;
}

export function getIstParts(now: Date): {
  dateIso: string;
  minutesOfDay: number;
  isWeekday: boolean;
} {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: MARKET_SESSION_CONFIG.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);

  return {
    dateIso: `${year}-${month}-${day}`,
    minutesOfDay: hour * 60 + minute,
    isWeekday: weekday !== "Sat" && weekday !== "Sun",
  };
}

export function formatCountdown(minutesLeft: number): string {
  const clamped = Math.max(0, Math.round(minutesLeft));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return h <= 0 ? `${m}m left` : `${h}h ${m}m left`;
}
