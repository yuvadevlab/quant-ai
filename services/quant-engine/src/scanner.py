"""Index-only Options Chain move predictor & Black-76 theoretical call scanner (no individual stocks)."""

from __future__ import annotations

import time
from datetime import datetime, timedelta, timezone
from typing import Any
from zoneinfo import ZoneInfo

import pandas as pd
import yfinance as yf

from indicators import atr_rma, ema
from delayed_quotes import fetch_delayed_indices
from options_math import OptionSide, black76_greeks
from structure import OhlcBar, detect_structure_events

IST = ZoneInfo("Asia/Kolkata")

# Index-only universe: (symbol, name, yahoo_ticker, strike_step, lot_size, expiry_weekday)
# Python weekday(): Monday=0, Tuesday=1, Wednesday=2, Thursday=3, Friday=4
# NSE NIFTY/BANKNIFTY weekly/monthly expiry = Tuesday; BSE SENSEX expiry = Thursday.
INDEX_OPTIONS_WATCHLIST: tuple[tuple[str, str, str, int, int, int], ...] = (
    ("NIFTY", "NIFTY 50", "^NSEI", 50, 75, 1),
    ("BANKNIFTY", "NIFTY BANK", "^NSEBANK", 100, 30, 1),
    ("SENSEX", "BSE SENSEX", "^BSESN", 100, 20, 3),
)
VIX_TICKER = "^INDIAVIX"

_SCAN_CACHE_TTL = 600.0
_SCAN_COOLDOWN = 600.0
_scan_cache: dict[str, Any] = {"ts": 0.0, "cooldown_until": 0.0, "quotes": {}, "vix": 14.0}
_history_cache: dict[tuple[str, str], dict[str, Any]] = {}
_summary_cache: dict[str, dict[str, Any]] = {}

RANGE_CONFIG: dict[str, tuple[str, str, bool]] = {
    "1D": ("1d", "5m", True),
    "5D": ("5d", "15m", True),
    "1M": ("1mo", "1d", False),
    "3M": ("3mo", "1d", False),
    "6M": ("6mo", "1d", False),
    "1Y": ("1y", "1d", False),
    "ALL": ("max", "1wk", False),
}

# Maps UI interval labels to (default_period, yahoo_interval, is_intraday, resample_rule)
INTERVAL_CONFIG: dict[str, tuple[str, str, bool, str | None]] = {
    "1m": ("1d", "1m", True, None),
    "3m": ("1d", "1m", True, "3min"),
    "5m": ("5d", "5m", True, None),
    "15m": ("5d", "15m", True, None),
    "30m": ("1mo", "30m", True, None),
    "1h": ("1mo", "60m", True, None),
    "1d": ("6mo", "1d", False, None),
}

_SYMBOL_TICKER_MAP: dict[str, str] = {
    **{symbol: ticker for symbol, _, ticker, _, _, _ in INDEX_OPTIONS_WATCHLIST},
    "VIX": VIX_TICKER,
}


def _next_weekly_expiry(now_utc: datetime, expiry_weekday: int) -> tuple[str, float]:
    """Returns ISO date string and days to nearest upcoming exchange expiry weekday (min 1 day)."""
    ist_now = now_utc.astimezone(IST)
    days_ahead = (expiry_weekday - ist_now.weekday()) % 7
    if days_ahead < 1:
        days_ahead += 7
    expiry_date = (ist_now + timedelta(days=days_ahead)).date()
    return expiry_date.isoformat(), float(days_ahead)


def _download_index_data() -> tuple[dict[str, pd.DataFrame], float]:
    now = time.time()
    cached_quotes: dict[str, pd.DataFrame] = _scan_cache["quotes"]
    cached_vix: float = float(_scan_cache["vix"])
    if cached_quotes and (now - float(_scan_cache["ts"])) < _SCAN_CACHE_TTL:
        return cached_quotes, cached_vix
    if now < float(_scan_cache["cooldown_until"]):
        return cached_quotes, cached_vix

    tickers = [t for _, _, t, _, _, _ in INDEX_OPTIONS_WATCHLIST] + [VIX_TICKER]
    try:
        frame = yf.download(
            tickers=tickers,
            period="6mo",
            interval="1d",
            group_by="ticker",
            auto_adjust=False,
            progress=False,
            threads=False,
        )
        if frame is None or frame.empty:
            raise ValueError("Empty yfinance index frame")

        parsed: dict[str, pd.DataFrame] = {}
        for symbol, _, ticker, _, _, _ in INDEX_OPTIONS_WATCHLIST:
            if isinstance(frame.columns, pd.MultiIndex) and ticker in frame.columns.get_level_values(0):
                sub = frame[ticker].dropna(subset=["Open", "High", "Low", "Close"])
                if len(sub) >= 30:
                    parsed[symbol] = sub

        vix_val = cached_vix
        if isinstance(frame.columns, pd.MultiIndex) and VIX_TICKER in frame.columns.get_level_values(0):
            vix_sub = frame[VIX_TICKER].dropna(subset=["Close"])
            if not vix_sub.empty:
                vix_val = max(8.0, min(60.0, float(vix_sub["Close"].iloc[-1])))

        if parsed:
            _scan_cache["ts"] = now
            _scan_cache["cooldown_until"] = 0.0
            _scan_cache["quotes"] = parsed
            _scan_cache["vix"] = vix_val
        return parsed, vix_val
    except Exception:
        _scan_cache["cooldown_until"] = now + _SCAN_COOLDOWN
        return cached_quotes, cached_vix


def get_latest_prices(symbols: list[str] | None = None) -> dict[str, float]:
    """Returns latest close prices for benchmark indices."""
    data, _ = _download_index_data()
    out: dict[str, float] = {}
    targets = symbols if symbols else list(data.keys())
    for sym in targets:
        df = data.get(sym)
        if df is not None and not df.empty:
            out[sym] = round(float(df["Close"].iloc[-1]), 2)
    return out


def get_index_summary(symbol: str = "NIFTY") -> dict[str, float] | None:
    """Returns real Open, Prev close, High, Low, 52-wk high, and 52-wk low from cached 1y daily bars."""
    sym = symbol.upper()
    ticker = _SYMBOL_TICKER_MAP.get(sym)
    if not ticker:
        return None

    now = time.time()
    cached = _summary_cache.get(sym)
    if cached and cached.get("summary") and (now - float(cached["ts"])) < _SCAN_CACHE_TTL:
        return cached["summary"]
    if cached and now < float(cached.get("cooldown_until", 0.0)):
        return cached.get("summary")

    try:
        df = yf.download(
            tickers=ticker,
            period="1y",
            interval="1d",
            auto_adjust=False,
            progress=False,
            threads=False,
        )
        if df is None or df.empty:
            raise ValueError("Empty yfinance 1y frame")
        if isinstance(df.columns, pd.MultiIndex):
            df = df.droplevel(1, axis=1)
        df = df.dropna(subset=["Open", "High", "Low", "Close"])
        if df.empty:
            return cached.get("summary") if cached else None

        latest = df.iloc[-1]
        prev_close = float(df.iloc[-2]["Close"]) if len(df) >= 2 else float(latest["Open"])
        summary = {
            "open": round(float(latest["Open"]), 2),
            "prevClose": round(prev_close, 2),
            "high": round(float(latest["High"]), 2),
            "low": round(float(latest["Low"]), 2),
            "week52High": round(float(df["High"].max()), 2),
            "week52Low": round(float(df["Low"].min()), 2),
        }
        _summary_cache[sym] = {
            "ts": now,
            "cooldown_until": 0.0,
            "summary": summary,
        }
        return summary
    except Exception:
        _summary_cache[sym] = {
            "ts": float(cached["ts"]) if cached else 0.0,
            "cooldown_until": now + _SCAN_COOLDOWN,
            "summary": cached.get("summary") if cached else None,
        }
        return cached.get("summary") if cached else None


def get_index_history(
    symbol: str = "NIFTY",
    days: int = 60,
    range_key: str | None = None,
    interval_key: str | None = None,
) -> list[dict[str, Any]]:
    """Returns cached OHLCV points for a benchmark index across selectable ranges and intervals."""
    sym = symbol.upper()
    ticker = _SYMBOL_TICKER_MAP.get(sym)
    if not ticker:
        return []

    raw_interval = (interval_key or "").strip()
    int_key = "1d" if raw_interval.upper() == "1D" else raw_interval.lower()
    rng_key = (range_key or "").upper()
    resample_rule: str | None = None

    if int_key in INTERVAL_CONFIG and rng_key in RANGE_CONFIG:
        rng_period, _, rng_is_intraday = RANGE_CONFIG[rng_key]
        default_period, interval, is_intraday, resample_rule = INTERVAL_CONFIG[int_key]
        # Respect Yahoo Finance max lookback limits per interval while honoring the user's range.
        if int_key in ("1m", "3m"):
            period = rng_period if rng_period in ("1d", "5d") else "7d"
        elif int_key in ("5m", "15m", "30m"):
            period = rng_period if rng_period in ("1d", "5d", "1mo") else "1mo"
        elif int_key == "1h":
            period = rng_period if rng_period in ("1d", "5d", "1mo", "3mo", "6mo", "1y") else "1y"
        else:
            period = rng_period
        if not is_intraday:
            is_intraday = rng_is_intraday
    elif int_key in INTERVAL_CONFIG:
        default_period, interval, is_intraday, resample_rule = INTERVAL_CONFIG[int_key]
        period = default_period
    elif rng_key in RANGE_CONFIG:
        period, interval, is_intraday = RANGE_CONFIG[rng_key]
    else:
        data, _ = _download_index_data()
        df = data.get(sym)
        if df is None or df.empty:
            return []
        sliced = df.tail(max(10, min(180, days)))
        return [
            {
                "date": ts.to_pydatetime().strftime("%Y-%m-%d"),
                "open": round(float(row["Open"]), 2),
                "high": round(float(row["High"]), 2),
                "low": round(float(row["Low"]), 2),
                "close": round(float(row["Close"]), 2),
            }
            for ts, row in sliced.iterrows()
        ]

    now = time.time()
    cache_key = (sym, f"{rng_key}:{int_key}")
    cached = _history_cache.get(cache_key)
    if cached and cached.get("points") and (now - float(cached["ts"])) < _SCAN_CACHE_TTL:
        return cached["points"]
    if cached and now < float(cached.get("cooldown_until", 0.0)):
        return cached.get("points", [])

    try:
        df = yf.download(
            tickers=ticker,
            period=period,
            interval=interval,
            auto_adjust=False,
            progress=False,
            threads=False,
        )
        if df is None or df.empty:
            raise ValueError("Empty yfinance history frame")

        if isinstance(df.columns, pd.MultiIndex):
            df = df.droplevel(1, axis=1)
        df = df.dropna(subset=["Open", "High", "Low", "Close"])
        if resample_rule and not df.empty:
            df = (
                df.resample(resample_rule)
                .agg({"Open": "first", "High": "max", "Low": "min", "Close": "last"})
                .dropna(subset=["Open", "High", "Low", "Close"])
            )
        if df.empty:
            return cached.get("points", []) if cached else []

        points: list[dict[str, Any]] = []
        for ts, row in df.iterrows():
            dt = ts.to_pydatetime()
            if is_intraday:
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                date_label = dt.astimezone(IST).strftime("%d %b %H:%M")
            else:
                date_label = dt.strftime("%Y-%m-%d")
            points.append(
                {
                    "date": date_label,
                    "open": round(float(row["Open"]), 2),
                    "high": round(float(row["High"]), 2),
                    "low": round(float(row["Low"]), 2),
                    "close": round(float(row["Close"]), 2),
                }
            )

        _history_cache[cache_key] = {
            "ts": now,
            "cooldown_until": 0.0,
            "points": points,
        }
        return points
    except Exception:
        _history_cache[cache_key] = {
            "ts": float(cached["ts"]) if cached else 0.0,
            "cooldown_until": now + _SCAN_COOLDOWN,
            "points": cached.get("points", []) if cached else [],
        }
        return cached.get("points", []) if cached else []


def scan_market_setups(min_risk_reward: float = 1.5, max_calls: int = 6) -> list[dict[str, Any]]:
    """Predicts next directional move on NIFTY, BANKNIFTY, and SENSEX and outputs ATM option BUY calls."""
    data, vix_pct = _download_index_data()
    now_utc = datetime.now(timezone.utc)
    scanned_at = now_utc.isoformat()
    sigma = vix_pct / 100.0
    setups: list[dict[str, Any]] = []

    for index_symbol, index_name, _, strike_step, lot_size, expiry_weekday in INDEX_OPTIONS_WATCHLIST:
        expiry_str, dte_days = _next_weekly_expiry(now_utc, expiry_weekday)
        t_years = dte_days / 365.0
        df = data.get(index_symbol)
        if df is None or len(df) < 30:
            continue

        closes = [float(v) for v in df["Close"].tolist()]
        highs = [float(v) for v in df["High"].tolist()]
        lows = [float(v) for v in df["Low"].tolist()]
        opens = [float(v) for v in df["Open"].tolist()]
        timestamps = [
            ts.to_pydatetime().astimezone(timezone.utc).isoformat()
            for ts in df.index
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

        # Predict next directional move of the index
        move_up = last_ema9 >= last_ema21
        option_side = OptionSide.CALL if move_up else OptionSide.PUT
        option_code = "CE" if move_up else "PE"
        contract_action = "BUY"
        predicted_move = "UP" if move_up else "DOWN"

        # Nearest ATM strike rounded to exchange strike step
        atm_strike = int(round(spot / strike_step) * strike_step)
        contract_symbol = f"{index_symbol} {atm_strike} {option_code}"

        # Deterministic Black-76 theoretical option premium using INDIA VIX as IV proxy
        greeks = black76_greeks(
            forward=spot,
            strike=float(atm_strike),
            time_to_expiry_years=t_years,
            risk_free_rate=0.065,
            sigma=sigma,
            side=option_side,
        )
        theo_price = max(5.0, float(greeks["price"]))
        delta = float(greeks["delta"])

        # Option premium stop-loss (-25%) and targets (+50% / +80% => R:R = 2.0)
        risk_pts = round(theo_price * 0.25, 2)
        reward1_pts = round(theo_price * 0.50, 2)
        reward2_pts = round(theo_price * 0.80, 2)
        stop_loss = round(max(1.0, theo_price - risk_pts), 2)
        target1 = round(theo_price + reward1_pts, 2)
        target2 = round(theo_price + reward2_pts, 2)
        rr = round(reward1_pts / risk_pts, 2) if risk_pts > 0 else 2.0
        if rr < min_risk_reward:
            continue

        # Market structure confirmation on recent 60 bars
        bars = [
            OhlcBar(
                ts=timestamps[i],
                open=opens[i],
                high=highs[i],
                low=lows[i],
                close=closes[i],
            )
            for i in range(max(0, len(closes) - 60), len(closes))
        ]
        structure = detect_structure_events(bars, width=2)
        recent_events = structure.get("events", [])[-3:]
        structure_tag = recent_events[-1]["type"] if recent_events else "TREND_ALIGNED"

        spread_pct = abs(last_ema9 - last_ema21) / spot * 100.0
        confidence = "HIGH" if spread_pct >= 0.8 and len(recent_events) > 0 else "MEDIUM"

        setups.append(
            {
                "symbol": contract_symbol,
                "name": f"{index_name} {atm_strike} {option_code} ({expiry_str})",
                "sector": "INDEX_OPTION",
                "direction": "LONG",
                "horizon": "INTRADAY",
                "strategySlug": "index-options-ema-b76-v1",
                "strategyName": f"Index Option {contract_action} ({predicted_move})",
                "strategyVersion": "1.0.0",
                "suggestedEntry": round(theo_price, 2),
                "stopLoss": stop_loss,
                "targets": [target1, target2],
                "riskReward": rr,
                "atr14": round(last_atr, 2),
                "ema9": round(last_ema9, 2),
                "ema21": round(last_ema21, 2),
                "structureEvent": structure_tag,
                "confidence": confidence,
                "freshness": "ESTIMATED",
                "sourceTs": timestamps[-1],
                "scannedAt": scanned_at,
                "reasoning": (
                    f"{index_name} spot {spot:,.2f} predicts {predicted_move} move "
                    f"(EMA9 {last_ema9:,.2f} vs EMA21 {last_ema21:,.2f}, {structure_tag}). "
                    f"{contract_action} {contract_symbol} (Exp {expiry_str}, Lot {lot_size}) "
                    f"estimated Black-76 premium {theo_price:.2f} at INDIA VIX {vix_pct:.2f}% "
                    f"(Delta {delta:+.2f}, Theta {greeks['theta']:+.2f}/day)."
                ),
            }
        )

    return setups[:max_calls]


def estimate_option_prices(contracts: list[dict[str, str]]) -> dict[str, dict[str, Any]]:
    """Re-prices active option contracts using current delayed index spot, INDIA VIX, and remaining DTE."""
    freshness, items = fetch_delayed_indices()
    spots: dict[str, float] = {}
    vix_pct = 14.0
    for item in items:
        sym = str(item.get("symbol", "")).upper()
        last = item.get("last")
        if last is None:
            continue
        if sym == "INDIAVIX":
            vix_pct = max(8.0, min(60.0, float(last)))
        else:
            spots[sym] = float(last)

    if not spots:
        return {}

    now_ist = datetime.now(timezone.utc).astimezone(IST)
    sigma = vix_pct / 100.0
    results: dict[str, dict[str, Any]] = {}

    for contract in contracts:
        symbol = str(contract.get("symbol", "")).strip()
        expiry_raw = str(contract.get("expiry", "")).strip()
        parts = symbol.split()
        if len(parts) < 3:
            continue
        index_sym = parts[0].upper()
        try:
            strike = float(parts[1])
        except ValueError:
            continue
        side_str = parts[2].upper()
        if side_str not in ("CE", "PE"):
            continue
        spot = spots.get(index_sym)
        if spot is None or spot <= 0:
            continue

        # Exact remaining fractional days to 15:30 IST on expiry date (min ~30 min floor).
        days_left = 1.0
        if expiry_raw:
            try:
                exp_date = datetime.fromisoformat(expiry_raw).date()
                exp_dt = datetime(exp_date.year, exp_date.month, exp_date.day, 15, 30, tzinfo=IST)
                remaining_sec = (exp_dt - now_ist).total_seconds()
                days_left = max(0.02, remaining_sec / 86400.0)
            except ValueError:
                days_left = 1.0

        greeks = black76_greeks(
            forward=spot,
            strike=strike,
            time_to_expiry_years=days_left / 365.0,
            risk_free_rate=0.065,
            sigma=sigma,
            side=OptionSide.CALL if side_str == "CE" else OptionSide.PUT,
        )
        results[symbol] = {
            "price": round(max(0.05, float(greeks["price"])), 2),
            "spot": round(spot, 2),
            "vix": round(vix_pct, 2),
            "daysToExpiry": round(days_left, 3),
            "freshness": freshness,
        }

    return results
