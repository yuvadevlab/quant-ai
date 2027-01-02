"""Market-scanning and option-estimation use cases."""

from __future__ import annotations

from calendar import monthrange
from datetime import UTC, date, datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

from quant_engine.application.market_data import (
    fetch_delayed_indices,
    load_index_data,
    load_intraday_index_data,
)
from quant_engine.domain.indicators import atr_rma, ema, rsi_rma
from quant_engine.domain.market_catalog import INDEX_OPTIONS_WATCHLIST
from quant_engine.domain.options_math import OptionSide, black76_greeks
from quant_engine.domain.structure import OhlcBar, detect_structure_events

IST = ZoneInfo("Asia/Kolkata")


def _last_weekday_of_month(year: int, month: int, weekday: int) -> date:
    """Return the last occurrence of weekday (0=Mon..6=Sun) in the given month."""
    last_day = date(year, month, monthrange(year, month)[1])
    offset = (last_day.weekday() - weekday) % 7
    return last_day - timedelta(days=offset)


def _next_expiry(
    now_utc: datetime, expiry_weekday: int, is_monthly_expiry: bool = False
) -> tuple[str, float]:
    """Return the next weekly or monthly exchange expiry date and horizon in days."""
    ist_now = now_utc.astimezone(IST)
    if is_monthly_expiry:
        year, month = ist_now.year, ist_now.month
        expiry_date = _last_weekday_of_month(year, month, expiry_weekday)
        if expiry_date <= ist_now.date():
            next_month = 1 if month == 12 else month + 1
            next_year = year + 1 if month == 12 else year
            expiry_date = _last_weekday_of_month(next_year, next_month, expiry_weekday)
        days_ahead = float((expiry_date - ist_now.date()).days)
        return expiry_date.isoformat(), max(1.0, days_ahead)

    days_ahead = (expiry_weekday - ist_now.weekday()) % 7
    if days_ahead < 1:
        days_ahead += 7
    expiry_date = (ist_now + timedelta(days=days_ahead)).date()
    return expiry_date.isoformat(), float(days_ahead)


def _latest_bar_date(df: Any) -> date | None:
    if df is None or len(df) == 0:
        return None
    ts = df.index[-1].to_pydatetime()
    if ts.tzinfo is None:
        ts = ts.replace(tzinfo=UTC)
    return ts.astimezone(IST).date()


def scan_market_setups(
    min_risk_reward: float = 1.5,
    max_calls: int = 6,
) -> list[dict[str, Any]]:
    """Produce estimated index-option setups with freshness, momentum, and chop filters."""
    daily_data, vix_pct = load_index_data()
    intraday_data = load_intraday_index_data()
    now_utc = datetime.now(UTC)
    scanned_at = now_utc.isoformat()
    sigma = vix_pct / 100.0
    setups: list[dict[str, Any]] = []

    # Determine the freshest session date across all daily feeds so stale indices are skipped.
    session_dates = [d for df in daily_data.values() if (d := _latest_bar_date(df)) is not None]
    freshest_date = max(session_dates) if session_dates else None

    for instrument in INDEX_OPTIONS_WATCHLIST:
        daily_df = daily_data.get(instrument.symbol)
        if daily_df is None or len(daily_df) < 30:
            continue

        bar_date = _latest_bar_date(daily_df)
        if freshest_date is not None and bar_date is not None and bar_date < freshest_date:
            # Skip stale index feeds (e.g. lagging BANKNIFTY bar) to prevent opposite-direction calls.
            continue

        intraday_df = intraday_data.get(instrument.symbol)
        if intraday_df is not None and len(intraday_df) >= 30:
            use_intraday = True
            signal_df = intraday_df
        else:
            use_intraday = False
            signal_df = daily_df

        closes = [float(value) for value in signal_df["Close"].tolist()]
        highs = [float(value) for value in signal_df["High"].tolist()]
        lows = [float(value) for value in signal_df["Low"].tolist()]
        opens = [float(value) for value in signal_df["Open"].tolist()]
        timestamps = [
            ts.to_pydatetime().replace(tzinfo=UTC).isoformat()
            if ts.to_pydatetime().tzinfo is None
            else ts.to_pydatetime().astimezone(UTC).isoformat()
            for ts in signal_df.index
        ]

        ema9 = ema(closes, 9)
        ema21 = ema(closes, 21)
        atr14 = atr_rma(highs, lows, closes, 14)
        rsi14 = rsi_rma(closes, 14)

        spot = closes[-1]
        last_ema9 = ema9[-1]
        last_ema21 = ema21[-1]
        last_atr = atr14[-1]
        last_rsi = rsi14[-1]
        if last_atr <= 0 or spot <= 0:
            continue

        # Chop filter: skip low-conviction flat regimes where EMA9 and EMA21 are virtually flat.
        spread_pct = abs(last_ema9 - last_ema21) / spot * 100.0
        min_spread_pct = 0.04 if use_intraday else 0.10
        if spread_pct < min_spread_pct:
            continue

        move_up = last_ema9 >= last_ema21
        # Momentum exhaustion & confirmation filter via RSI(14).
        if move_up and not (50.0 <= last_rsi <= 76.0):
            continue
        if not move_up and not (24.0 <= last_rsi <= 50.0):
            continue

        daily_closes = [float(v) for v in daily_df["Close"].tolist()]
        daily_up = ema(daily_closes, 9)[-1] >= ema(daily_closes, 21)[-1]
        htf_aligned = daily_up == move_up

        expiry_str, dte_days = _next_expiry(
            now_utc, instrument.expiry_weekday, instrument.is_monthly_expiry
        )
        option_side = OptionSide.CALL if move_up else OptionSide.PUT
        option_code = "CE" if move_up else "PE"
        predicted_move = "UP" if move_up else "DOWN"
        atm_strike = int(round(spot / instrument.strike_step) * instrument.strike_step)
        contract_symbol = f"{instrument.symbol} {atm_strike} {option_code}"

        greeks = black76_greeks(
            forward=spot,
            strike=float(atm_strike),
            time_to_expiry_years=dte_days / 365.0,
            risk_free_rate=0.065,
            sigma=sigma,
            side=option_side,
        )
        theo_price = max(5.0, float(greeks["price"]))
        # Tighter 20% SL and realistic 30% / 55% targets (1.5R / 2.75R) based on historical MFE/MAE.
        risk_pts = round(theo_price * 0.20, 2)
        reward1_pts = round(theo_price * 0.30, 2)
        reward2_pts = round(theo_price * 0.55, 2)
        stop_loss = round(max(1.0, theo_price - risk_pts), 2)
        target1 = round(theo_price + reward1_pts, 2)
        target2 = round(theo_price + reward2_pts, 2)
        risk_reward = round(reward1_pts / risk_pts, 2) if risk_pts > 0 else 1.5
        if risk_reward < min_risk_reward:
            continue

        bars = [
            OhlcBar(
                ts=timestamps[index],
                open=opens[index],
                high=highs[index],
                low=lows[index],
                close=closes[index],
            )
            for index in range(max(0, len(closes) - 60), len(closes))
        ]
        events = detect_structure_events(bars, width=2).get("events", [])[-3:]
        structure_tag = events[-1]["type"] if events else "TREND_ALIGNED"
        confidence = (
            "HIGH" if (htf_aligned and events and spread_pct >= min_spread_pct * 2) else "MEDIUM"
        )
        tf_label = "15m" if use_intraday else "1d"

        setups.append(
            {
                "symbol": contract_symbol,
                "name": f"{instrument.name} {atm_strike} {option_code} ({expiry_str})",
                "sector": "INDEX_OPTION",
                "direction": "LONG",
                "horizon": "INTRADAY",
                "strategySlug": "index-options-ema-rsi-b76-v2",
                "strategyName": f"Index Option BUY ({predicted_move})",
                "strategyVersion": "2.0.0",
                "suggestedEntry": round(theo_price, 2),
                "stopLoss": stop_loss,
                "targets": [target1, target2],
                "riskReward": risk_reward,
                "atr14": round(last_atr, 2),
                "ema9": round(last_ema9, 2),
                "ema21": round(last_ema21, 2),
                "structureEvent": structure_tag,
                "confidence": confidence,
                "freshness": "ESTIMATED",
                "sourceTs": timestamps[-1],
                "scannedAt": scanned_at,
                "reasoning": (
                    f"{instrument.name} spot {spot:,.2f} ({tf_label}) predicts {predicted_move} move "
                    f"(EMA9 {last_ema9:,.2f} vs EMA21 {last_ema21:,.2f}, RSI14 {last_rsi:.1f}, {structure_tag}). "
                    f"BUY {contract_symbol} (Exp {expiry_str}, Lot {instrument.lot_size}) "
                    f"estimated Black-76 premium {theo_price:.2f} at INDIA VIX {vix_pct:.2f}% "
                    f"(Delta {greeks['delta']:+.2f}, Theta {greeks['theta']:+.2f}/day)."
                ),
            }
        )

    return setups[:max_calls]


def estimate_option_prices(
    contracts: list[dict[str, str]],
) -> dict[str, dict[str, Any]]:
    """Estimate active option contracts using delayed spot, volatility, and expiry."""
    freshness, items = fetch_delayed_indices()
    spots: dict[str, float] = {}
    vix_pct = 14.0
    for item in items:
        symbol = str(item.get("symbol", "")).upper()
        last = item.get("last")
        if last is None:
            continue
        if symbol == "INDIAVIX":
            vix_pct = max(8.0, min(60.0, float(last)))
        else:
            spots[symbol] = float(last)

    if not spots:
        return {}

    now_ist = datetime.now(UTC).astimezone(IST)
    sigma = vix_pct / 100.0
    results: dict[str, dict[str, Any]] = {}
    for contract in contracts:
        symbol = str(contract.get("symbol", "")).strip()
        expiry_raw = str(contract.get("expiry", "")).strip()
        parts = symbol.split()
        if len(parts) < 3:
            continue
        index_symbol = parts[0].upper()
        try:
            strike = float(parts[1])
        except ValueError:
            continue
        side = parts[2].upper()
        if side not in ("CE", "PE"):
            continue
        spot = spots.get(index_symbol)
        if spot is None or spot <= 0:
            continue

        days_left = 1.0
        if expiry_raw:
            try:
                expiry_date = datetime.fromisoformat(expiry_raw).date()
                expiry_at_close = datetime(
                    expiry_date.year, expiry_date.month, expiry_date.day, 15, 30, tzinfo=IST
                )
                remaining_seconds = (expiry_at_close - now_ist).total_seconds()
                days_left = max(0.02, remaining_seconds / 86400.0)
            except ValueError:
                days_left = 1.0

        greeks = black76_greeks(
            forward=spot,
            strike=strike,
            time_to_expiry_years=days_left / 365.0,
            risk_free_rate=0.065,
            sigma=sigma,
            side=OptionSide.CALL if side == "CE" else OptionSide.PUT,
        )
        results[symbol] = {
            "price": round(max(0.05, float(greeks["price"])), 2),
            "spot": round(spot, 2),
            "vix": round(vix_pct, 2),
            "daysToExpiry": round(days_left, 3),
            "freshness": freshness,
        }

    return results
