"""Numerical verification tests for QuantAI compute engine."""

from quant_engine.domain.backtest import (
    BacktestBar,
    SignalSide,
    TradeMode,
    TradeSignal,
    run_backtest,
)
from quant_engine.domain.indicators import atr_rma, ema
from quant_engine.domain.option_chain import StrikeRow, summarize_option_chain
from quant_engine.domain.options_math import (
    OptionSide,
    black76_greeks,
    black76_price,
    solve_implied_volatility,
)
from quant_engine.domain.structure import (
    OhlcBar,
    detect_fvgs,
    detect_structure_events,
    detect_swings,
)


def test_ema_causal_monotonic():
    result = ema([100.0, 102.0, 104.0, 106.0], period=3)
    assert len(result) == 4
    assert result[0] == 100.0
    assert result[0] < result[1] < result[2] < result[3] < 106.0


def test_atr_positive():
    result = atr_rma(
        highs=[105.0, 107.0, 106.0],
        lows=[100.0, 101.0, 102.0],
        closes=[103.0, 106.0, 104.0],
        period=14,
    )
    assert len(result) == 3
    assert all(v > 0 for v in result)


def test_black76_iv_roundtrip():
    price = black76_price(24000.0, 24000.0, 7 / 365, 0.065, 0.14, OptionSide.CALL)
    iv = solve_implied_volatility(price, 24000.0, 24000.0, 7 / 365, 0.065, OptionSide.CALL)
    assert iv is not None
    assert abs(iv - 0.14) < 1e-4


def test_black76_put_call_delta_relation():
    call_g = black76_greeks(24000.0, 24000.0, 30 / 365, 0.065, 0.15, OptionSide.CALL)
    put_g = black76_greeks(24000.0, 24000.0, 30 / 365, 0.065, 0.15, OptionSide.PUT)
    assert 0.45 < call_g["delta"] < 0.55
    assert -0.55 < put_g["delta"] < -0.45
    assert call_g["gamma"] > 0
    assert put_g["gamma"] > 0


def test_swings_confirm_with_lag_no_lookahead():
    bars = [OhlcBar(f"t{i}", 10, h, 8, 9) for i, h in enumerate([10, 11, 15, 11, 10, 9, 8])]
    pivots = detect_swings(bars, width=2)
    highs = [p for p in pivots if p["kind"] == "H"]
    assert len(highs) == 1
    assert highs[0]["index"] == 2
    assert highs[0]["confirmed_at_index"] == 4


def test_structure_bos_and_fvg():
    bars = [
        OhlcBar("t0", 100, 102, 99, 101),
        OhlcBar("t1", 101, 105, 100, 104),
        OhlcBar("t2", 104, 110, 103, 109),
        OhlcBar("t3", 109, 107, 106, 106.5),
        OhlcBar("t4", 106.5, 107, 104, 105),
        OhlcBar("t5", 105, 112, 105, 111.5),
    ]
    res = detect_structure_events(bars, width=2)
    assert any(e["direction"] == "bull" for e in res["events"])
    gaps = detect_fvgs(bars)
    assert any(g["direction"] == "bull" for g in gaps)


def test_option_chain_summary():
    rows = [
        StrikeRow(23900, ce_oi=1000, pe_oi=4000, ce_volume=100, pe_volume=300),
        StrikeRow(24000, ce_oi=5000, pe_oi=5000, ce_ltp=150.0, pe_ltp=140.0),
        StrikeRow(24100, ce_oi=4000, pe_oi=1000, ce_volume=300, pe_volume=100),
    ]
    summary = summarize_option_chain(24000.0, rows)
    assert summary["pcr_oi"] == 1.0
    assert summary["max_pain"] == 24000.0
    assert summary["atm_strike"] == 24000.0
    assert summary["atm_straddle"] == 290.0
    assert summary["expected_move_pct"] is not None


def test_backtest_stop_first_on_ambiguous_bar():
    bars = [
        BacktestBar("t0", 100, 101, 99, 100),
        BacktestBar("t1", 100, 110, 90, 105),
    ]
    signals = [TradeSignal(0, SignalSide.LONG, stop_loss=95, target=108)]
    res = run_backtest(bars, signals, mode=TradeMode.INTRADAY)
    assert res["metrics"]["closed_trades"] == 1
    assert res["trades"][0]["outcome"] == "STOP_HIT"
    assert res["trades"][0]["exit_price"] == 95.0
    assert res["trades"][0]["net_r"] < -1.0


def test_backtest_gap_through_stop_fills_at_open():
    bars = [
        BacktestBar("t0", 100, 101, 99, 100),
        BacktestBar("t1", 100, 102, 99, 101),
        BacktestBar("t2", 88, 92, 87, 90),
    ]
    signals = [TradeSignal(0, SignalSide.LONG, stop_loss=95, target=110)]
    res = run_backtest(bars, signals, mode=TradeMode.DELIVERY)
    assert res["trades"][0]["outcome"] == "GAP_STOP_HIT"
    assert res["trades"][0]["exit_price"] == 88.0


def test_backtest_gap_through_target_fills_conservatively_at_target():
    bars = [
        BacktestBar("t0", 100, 101, 99, 100),
        BacktestBar("t1", 100, 103, 99, 102),
        BacktestBar("t2", 120, 125, 119, 124),
    ]
    signals = [TradeSignal(0, SignalSide.LONG, stop_loss=95, target=110)]
    res = run_backtest(bars, signals, mode=TradeMode.INTRADAY)
    assert res["trades"][0]["outcome"] == "TARGET_HIT"
    assert res["trades"][0]["exit_price"] == 110.0
    assert res["metrics"]["max_drawdown_r"] == 0.0
