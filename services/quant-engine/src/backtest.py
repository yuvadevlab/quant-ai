"""Bar-by-bar backtesting simulator with conservative fills and versioned Indian cost schedules."""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum


class TradeMode(str, Enum):
    INTRADAY = "INTRADAY"
    DELIVERY = "DELIVERY"


class SignalSide(str, Enum):
    LONG = "LONG"
    SHORT = "SHORT"


@dataclass(frozen=True)
class CostSchedule:
    version: str
    brokerage_pct: float
    brokerage_cap_inr: float | None
    stt_buy_pct: float
    stt_sell_pct: float
    exchange_txn_pct_per_side: float
    sebi_pct_per_side: float
    stamp_buy_pct: float
    dp_charge_sell_inr: float
    gst_pct: float
    slippage_bps_per_side: float


IN_2026_INTRADAY = CostSchedule(
    version="IN-2026-V1",
    brokerage_pct=0.0003,
    brokerage_cap_inr=20.0,
    stt_buy_pct=0.0,
    stt_sell_pct=0.00025,
    exchange_txn_pct_per_side=0.0000297,
    sebi_pct_per_side=0.000001,
    stamp_buy_pct=0.00003,
    dp_charge_sell_inr=0.0,
    gst_pct=0.18,
    slippage_bps_per_side=2.0,
)

IN_2026_DELIVERY = CostSchedule(
    version="IN-2026-V1",
    brokerage_pct=0.0,
    brokerage_cap_inr=None,
    stt_buy_pct=0.001,
    stt_sell_pct=0.001,
    exchange_txn_pct_per_side=0.0000297,
    sebi_pct_per_side=0.000001,
    stamp_buy_pct=0.00015,
    dp_charge_sell_inr=15.93,
    gst_pct=0.18,
    slippage_bps_per_side=5.0,
)


@dataclass(frozen=True)
class BacktestBar:
    ts: str
    open: float
    high: float
    low: float
    close: float


@dataclass(frozen=True)
class TradeSignal:
    signal_index: int
    side: SignalSide
    stop_loss: float
    target: float
    max_hold_bars: int = 20


def round_trip_cost_fraction(
    schedule: CostSchedule, notional_inr: float = 100_000.0
) -> float:
    """Compute full round-trip transaction cost + slippage as a fraction of notional."""
    if notional_inr <= 0:
        raise ValueError("notional_inr must be positive")

    brok_per_side = schedule.brokerage_pct * notional_inr
    if schedule.brokerage_cap_inr is not None:
        brok_per_side = min(brok_per_side, schedule.brokerage_cap_inr)
    brok_frac = (2.0 * brok_per_side) / notional_inr
    txn_frac = 2.0 * schedule.exchange_txn_pct_per_side
    sebi_frac = 2.0 * schedule.sebi_pct_per_side
    dp_frac = schedule.dp_charge_sell_inr / notional_inr
    gst_frac = schedule.gst_pct * (brok_frac + txn_frac + sebi_frac + dp_frac)
    slip_frac = (2.0 * schedule.slippage_bps_per_side) / 10_000.0
    return (
        brok_frac
        + schedule.stt_buy_pct
        + schedule.stt_sell_pct
        + txn_frac
        + sebi_frac
        + schedule.stamp_buy_pct
        + dp_frac
        + gst_frac
        + slip_frac
    )


def run_backtest(
    bars: list[BacktestBar],
    signals: list[TradeSignal],
    mode: TradeMode = TradeMode.INTRADAY,
    notional_inr: float = 100_000.0,
) -> dict:
    """Simulate trades entering on next bar's open with stop-first ambiguity & gap-through-stop."""
    schedule = IN_2026_INTRADAY if mode == TradeMode.INTRADAY else IN_2026_DELIVERY
    cost_frac = round_trip_cost_fraction(schedule, notional_inr)

    trades: list[dict] = []
    equity_r = 0.0
    peak_r = 0.0
    max_drawdown_r = 0.0
    equity_curve: list[dict] = []
    busy_until = -1

    for sig in sorted(signals, key=lambda s: s.signal_index):
        entry_idx = sig.signal_index + 1
        if entry_idx >= len(bars) or entry_idx <= busy_until:
            continue

        entry_bar = bars[entry_idx]
        entry_px = entry_bar.open
        is_long = sig.side == SignalSide.LONG
        risk = (entry_px - sig.stop_loss) if is_long else (sig.stop_loss - entry_px)
        if risk <= 0:
            continue

        end_idx = min(len(bars) - 1, entry_idx + max(1, sig.max_hold_bars) - 1)
        exit_idx = end_idx
        exit_px = bars[end_idx].close
        outcome = "TIME_EXIT"

        for j in range(entry_idx, end_idx + 1):
            b = bars[j]
            if is_long:
                if j > entry_idx and b.open <= sig.stop_loss:
                    exit_idx, exit_px, outcome = j, b.open, "GAP_STOP_HIT"
                    break
                if b.low <= sig.stop_loss:
                    exit_idx, exit_px, outcome = j, sig.stop_loss, "STOP_HIT"
                    break
                if b.high >= sig.target:
                    exit_idx, exit_px, outcome = j, sig.target, "TARGET_HIT"
                    break
            else:
                if j > entry_idx and b.open >= sig.stop_loss:
                    exit_idx, exit_px, outcome = j, b.open, "GAP_STOP_HIT"
                    break
                if b.high >= sig.stop_loss:
                    exit_idx, exit_px, outcome = j, sig.stop_loss, "STOP_HIT"
                    break
                if b.low <= sig.target:
                    exit_idx, exit_px, outcome = j, sig.target, "TARGET_HIT"
                    break

        busy_until = exit_idx
        gross_move = (exit_px - entry_px) if is_long else (entry_px - exit_px)
        gross_pct = gross_move / entry_px
        net_pct = gross_pct - cost_frac
        net_r = (net_pct * entry_px) / risk

        equity_r += net_r
        peak_r = max(peak_r, equity_r)
        drawdown_r = peak_r - equity_r
        max_drawdown_r = max(max_drawdown_r, drawdown_r)

        trades.append(
            {
                "entry_ts": entry_bar.ts,
                "exit_ts": bars[exit_idx].ts,
                "side": sig.side.value,
                "entry_price": round(entry_px, 4),
                "exit_price": round(exit_px, 4),
                "stop_loss": round(sig.stop_loss, 4),
                "target": round(sig.target, 4),
                "outcome": outcome,
                "gross_pnl_pct": round(gross_pct * 100.0, 4),
                "net_pnl_pct": round(net_pct * 100.0, 4),
                "net_r": round(net_r, 4),
                "bars_held": exit_idx - entry_idx + 1,
            }
        )
        equity_curve.append(
            {
                "ts": bars[exit_idx].ts,
                "equity_r": round(equity_r, 4),
                "drawdown_r": round(drawdown_r, 4),
            }
        )

    closed = len(trades)
    wins = [t["net_r"] for t in trades if t["net_r"] > 0]
    losses = [abs(t["net_r"]) for t in trades if t["net_r"] < 0]
    win_rate = round((len(wins) / closed) * 100.0, 2) if closed > 0 else None
    avg_r = round(sum(t["net_r"] for t in trades) / closed, 4) if closed > 0 else None
    profit_factor = (
        round(sum(wins) / sum(losses), 4)
        if losses and sum(losses) > 0
        else None
    )

    return {
        "cost_schedule_version": schedule.version,
        "round_trip_cost_pct": round(cost_frac * 100.0, 4),
        "metrics": {
            "closed_trades": closed,
            "win_rate": win_rate,
            "avg_r": avg_r,
            "profit_factor": profit_factor,
            "total_r": round(equity_r, 4),
            "max_drawdown_r": round(max_drawdown_r, 4),
        },
        "trades": trades,
        "equity_curve": equity_curve,
    }
