"""Market-scanning and option-estimation use cases."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

from quant_engine.application.market_data import fetch_delayed_indices, load_index_data
from quant_engine.domain.indicators import atr_rma, ema
from quant_engine.domain.market_catalog import INDEX_OPTIONS_WATCHLIST
from quant_engine.domain.options_math import OptionSide, black76_greeks
from quant_engine.domain.structure import OhlcBar, detect_structure_events

IST = ZoneInfo("Asia/Kolkata")


def _next_weekly_expiry(now_utc: datetime, expiry_weekday: int) -> tuple[str, float]:
    """Return the next exchange expiry date and its whole-day horizon."""
    ist_now = now_utc.astimezone(IST)
    days_ahead = (expiry_weekday - ist_now.weekday()) % 7
    if days_ahead < 1:
        days_ahead += 7
    expiry_date = (ist_now + timedelta(days=days_ahead)).date()
    return expiry_date.isoformat(), float(days_ahead)


def scan_market_setups(
    min_risk_reward: float = 1.5,
    max_calls: int = 6,
) -> list[dict[str, Any]]:
    """Produce estimated index-option setups from delayed index data."""
    data, vix_pct = load_index_data()
    now_utc = datetime.now(UTC)
    scanned_at = now_utc.isoformat()
    sigma = vix_pct / 100.0
    setups: list[dict[str, Any]] = []

    for instrument in INDEX_OPTIONS_WATCHLIST:
        expiry_str, dte_days = _next_weekly_expiry(now_utc, instrument.expiry_weekday)
        df = data.get(instrument.symbol)
        if df is None or len(df) < 30:
            continue

        closes = [float(value) for value in df["Close"].tolist()]
        highs = [float(value) for value in df["High"].tolist()]
        lows = [float(value) for value in df["Low"].tolist()]
        opens = [float(value) for value in df["Open"].tolist()]
        timestamps = [
            timestamp.to_pydatetime().astimezone(UTC).isoformat() for timestamp in df.index
        ]

        ema9 = ema(closes, 9)
        ema21 = ema(closes, 21)
        atr14 = atr_rma(highs, lows, closes, 14)
        spot = closes[-1]
        last_ema9 = ema9[-1]
        last_ema21 = ema21[-1]
        last_atr = atr14[-1]
        if last_atr <= 0 or spot <= 0:
            continue

        move_up = last_ema9 >= last_ema21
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
        risk_pts = round(theo_price * 0.25, 2)
        reward1_pts = round(theo_price * 0.50, 2)
        reward2_pts = round(theo_price * 0.80, 2)
        stop_loss = round(max(1.0, theo_price - risk_pts), 2)
        target1 = round(theo_price + reward1_pts, 2)
        target2 = round(theo_price + reward2_pts, 2)
        risk_reward = round(reward1_pts / risk_pts, 2) if risk_pts > 0 else 2.0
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
        spread_pct = abs(last_ema9 - last_ema21) / spot * 100.0
        confidence = "HIGH" if spread_pct >= 0.8 and events else "MEDIUM"

        setups.append(
            {
                "symbol": contract_symbol,
                "name": f"{instrument.name} {atm_strike} {option_code} ({expiry_str})",
                "sector": "INDEX_OPTION",
                "direction": "LONG",
                "horizon": "INTRADAY",
                "strategySlug": "index-options-ema-b76-v1",
                "strategyName": f"Index Option BUY ({predicted_move})",
                "strategyVersion": "1.0.0",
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
                    f"{instrument.name} spot {spot:,.2f} predicts {predicted_move} move "
                    f"(EMA9 {last_ema9:,.2f} vs EMA21 {last_ema21:,.2f}, {structure_tag}). "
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
