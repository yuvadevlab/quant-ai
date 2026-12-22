/**
 * @file apps/web/src/features/predictions/format-action.ts
 * @description Formats option contract symbol + trade direction into explicit BUY/SELL CALL/PUT labels.
 */

import {
  OptionContractType,
  OptionSide,
  TradeAction,
  TradeDirection,
} from "@quant-ai/shared-types";

export function formatOptionAction(symbol: string, direction: string): string {
  const upperSymbol = symbol.toUpperCase();
  const isBuy = direction.toUpperCase() !== TradeDirection.SHORT;
  const verb = isBuy ? TradeAction.BUY : TradeAction.SELL;

  if (upperSymbol.endsWith(` ${OptionSide.CALL}`)) {
    return `${verb} ${OptionContractType.CALL} (${OptionSide.CALL})`;
  }
  if (upperSymbol.endsWith(` ${OptionSide.PUT}`)) {
    return `${verb} ${OptionContractType.PUT} (${OptionSide.PUT})`;
  }
  return verb;
}

function getOrdinal(day: number): string {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

function isLastWeekdayOfMonth(date: Date): boolean {
  const nextWeek = new Date(date.getTime());
  nextWeek.setUTCDate(date.getUTCDate() + 7);
  return nextWeek.getUTCMonth() !== date.getUTCMonth();
}

export interface HybridContractLabel {
  readonly primary: string;
  readonly subtext: string | null;
}

export function formatHybridContract(symbol: string, name: string): HybridContractLabel {
  const match = /\((\d{4}-\d{2}-\d{2})\)/.exec(name);
  if (!match?.[1]) {
    return { primary: symbol, subtext: null };
  }
  const parsed = new Date(`${match[1]}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return { primary: symbol, subtext: match[1] };
  }

  const parts = symbol.trim().split(/\s+/);
  const index = parts[0] ?? symbol;
  const strike = parts[1] ?? "";
  const side = parts[2] ?? "";

  const dayNum = parsed.getUTCDate();
  const monthUpper = parsed
    .toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })
    .toUpperCase();
  const datePart = parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const dayPart = parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    timeZone: "UTC",
  });

  const isMonthly = isLastWeekdayOfMonth(parsed);
  const primary =
    strike && side
      ? isMonthly
        ? `${index} ${monthUpper} ${strike} ${side}`
        : `${index} ${getOrdinal(dayNum)} W ${monthUpper} ${strike} ${side}`
      : symbol;

  return {
    primary,
    subtext: `${datePart} · ${dayPart} ${isMonthly ? "Monthly" : "Weekly"}`,
  };
}
