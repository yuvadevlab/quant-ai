/**
 * @file apps/web/src/features/shell/market-session.ts
 * @description IST market session status and rotating weekly index expiry countdowns.
 */

export enum MarketSessionStatus {
  PRE_OPEN = "PRE_OPEN",
  OPEN = "OPEN",
  CLOSED = "CLOSED",
}

export interface IndexExpiryInfo {
  readonly symbol: string;
  readonly weekdayLabel: string;
  readonly daysLeft: number;
}

export interface MarketSessionSnapshot {
  readonly status: MarketSessionStatus;
  readonly istClock: string;
  readonly expiries: readonly IndexExpiryInfo[];
}

const IST_TIMEZONE = "Asia/Kolkata";
const INDEX_EXPIRY_SCHEDULE: readonly {
  readonly symbol: string;
  readonly weekday: number;
  readonly weekdayLabel: string;
}[] = [
  { symbol: "NIFTY", weekday: 2, weekdayLabel: "Tue" },
  { symbol: "BANKNIFTY", weekday: 2, weekdayLabel: "Tue" },
  { symbol: "SENSEX", weekday: 4, weekdayLabel: "Thu" },
];

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const MARKET_PRE_OPEN_MINUTES = 9 * 60;
const MARKET_OPEN_MINUTES = 9 * 60 + 15;
const MARKET_CLOSE_MINUTES = 15 * 60 + 30;

export function getMarketSessionSnapshot(now: Date = new Date()): MarketSessionSnapshot {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST_TIMEZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekdayLabel = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const day = WEEKDAY_MAP[weekdayLabel] ?? 1;
  const totalMinutes = hour * 60 + minute;
  const isWeekday = day >= 1 && day <= 5;

  let status = MarketSessionStatus.CLOSED;
  if (isWeekday && totalMinutes >= MARKET_PRE_OPEN_MINUTES && totalMinutes < MARKET_OPEN_MINUTES) {
    status = MarketSessionStatus.PRE_OPEN;
  } else if (
    isWeekday &&
    totalMinutes >= MARKET_OPEN_MINUTES &&
    totalMinutes < MARKET_CLOSE_MINUTES
  ) {
    status = MarketSessionStatus.OPEN;
  }

  const expiries = INDEX_EXPIRY_SCHEDULE.map((item) => {
    let daysLeft = (item.weekday - day + 7) % 7;
    if (daysLeft === 0 && totalMinutes >= MARKET_CLOSE_MINUTES) {
      daysLeft = 7;
    }
    return {
      symbol: item.symbol,
      weekdayLabel: item.weekdayLabel,
      daysLeft,
    };
  }).sort((a, b) => a.daysLeft - b.daysLeft);

  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");

  return {
    status,
    istClock: `${hh}:${mm} IST`,
    expiries,
  };
}
