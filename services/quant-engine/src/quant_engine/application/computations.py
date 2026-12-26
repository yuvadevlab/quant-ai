"""Compute use cases coordinating HTTP inputs with domain calculations."""

from __future__ import annotations

from typing import Any

from quant_engine.domain.backtest import BacktestBar, TradeMode, TradeSignal, run_backtest
from quant_engine.domain.indicators import atr_rma, ema
from quant_engine.domain.option_chain import StrikeRow, summarize_option_chain
from quant_engine.domain.options_math import (
    OptionSide,
    black76_greeks,
    solve_implied_volatility,
)
from quant_engine.domain.structure import OhlcBar, detect_fvgs, detect_structure_events


def calculate_ema(values: list[float], period: int) -> dict[str, list[float]]:
    """Calculate EMA values and apply the engine's response precision."""
    return {"ema": [round(value, 6) for value in ema(values, period)]}


def calculate_atr(
    highs: list[float],
    lows: list[float],
    closes: list[float],
    period: int,
) -> dict[str, list[float]]:
    """Calculate Wilder-smoothed ATR values."""
    return {"atr": atr_rma(highs, lows, closes, period)}


def analyze_structure(
    bars: list[dict[str, Any]],
    pivot_width: int,
) -> dict[str, Any]:
    """Calculate structure events and fair-value gaps for OHLC bars."""
    domain_bars = [
        OhlcBar(
            ts=bar["ts"],
            open=bar["open"],
            high=bar["high"],
            low=bar["low"],
            close=bar["close"],
        )
        for bar in bars
    ]
    result = detect_structure_events(domain_bars, width=pivot_width)
    result["fvgs"] = detect_fvgs(domain_bars)
    return result


def calculate_option_greeks(
    forward: float,
    strike: float,
    time_to_expiry_years: float,
    risk_free_rate: float,
    sigma: float | None,
    market_price: float | None,
    side: OptionSide,
) -> dict[str, float | None] | None:
    """Calculate Black-76 Greeks, solving volatility from a market price if needed."""
    resolved_sigma = sigma
    if resolved_sigma is None:
        if market_price is None:
            return None
        resolved_sigma = solve_implied_volatility(
            market_price,
            forward,
            strike,
            time_to_expiry_years,
            risk_free_rate,
            side,
        )
        if resolved_sigma is None:
            return None

    greeks = black76_greeks(
        forward,
        strike,
        time_to_expiry_years,
        risk_free_rate,
        resolved_sigma,
        side,
    )
    return {"iv": resolved_sigma, **greeks}


def summarize_chain(
    spot: float,
    rows: list[dict[str, Any]],
) -> dict[str, float | None]:
    """Summarize option-chain rows using the domain calculation."""
    return summarize_option_chain(spot, [StrikeRow(**row) for row in rows])


def run_backtest_use_case(
    bars: list[dict[str, Any]],
    signals: list[dict[str, Any]],
    mode: TradeMode,
    notional_inr: float,
) -> dict[str, Any]:
    """Build domain backtest inputs and return the simulation result."""
    domain_bars = [
        BacktestBar(
            ts=bar["ts"],
            open=bar["open"],
            high=bar["high"],
            low=bar["low"],
            close=bar["close"],
        )
        for bar in bars
    ]
    domain_signals = [TradeSignal(**signal) for signal in signals]
    return run_backtest(
        bars=domain_bars,
        signals=domain_signals,
        mode=mode,
        notional_inr=notional_inr,
    )
