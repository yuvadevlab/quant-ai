"""Yahoo Finance history adapter and range normalization."""

from __future__ import annotations

import logging
import time
from datetime import UTC
from typing import Any
from zoneinfo import ZoneInfo

import pandas as pd
import yfinance as yf

from quant_engine.infrastructure.market_data.index_quotes import (
    _SCAN_CACHE_TTL,
    _SCAN_COOLDOWN,
    load_index_data,
)
from quant_engine.infrastructure.market_data.yahoo_symbols import TICKERS_BY_SYMBOL

IST = ZoneInfo("Asia/Kolkata")

_history_cache: dict[tuple[str, str], dict[str, Any]] = {}

_summary_cache: dict[str, dict[str, Any]] = {}
_logger = logging.getLogger(__name__)

RANGE_CONFIG: dict[str, tuple[str, str, bool]] = {
    "1D": ("1d", "5m", True),
    "5D": ("5d", "15m", True),
    "1M": ("1mo", "1d", False),
    "3M": ("3mo", "1d", False),
    "6M": ("6mo", "1d", False),
    "1Y": ("1y", "1d", False),
    "ALL": ("max", "1wk", False),
}

INTERVAL_CONFIG: dict[str, tuple[str, str, bool, str | None]] = {
    "1m": ("1d", "1m", True, None),
    "3m": ("1d", "1m", True, "3min"),
    "5m": ("5d", "5m", True, None),
    "15m": ("5d", "15m", True, None),
    "30m": ("1mo", "30m", True, None),
    "1h": ("1mo", "60m", True, None),
    "1d": ("6mo", "1d", False, None),
}


def get_index_summary(symbol: str = "NIFTY") -> dict[str, float] | None:
    """Returns real Open, Prev close, High, Low, 52-wk high, and 52-wk low from cached 1y daily bars."""
    sym = symbol.upper()
    ticker = TICKERS_BY_SYMBOL.get(sym)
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
        _logger.exception("Yahoo Finance index summary fetch failed; returning cached data")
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
    ticker = TICKERS_BY_SYMBOL.get(sym)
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
        data, _ = load_index_data()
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
                    dt = dt.replace(tzinfo=UTC)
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
        _logger.exception("Yahoo Finance index history fetch failed; returning cached data")
        _history_cache[cache_key] = {
            "ts": float(cached["ts"]) if cached else 0.0,
            "cooldown_until": now + _SCAN_COOLDOWN,
            "points": cached.get("points", []) if cached else [],
        }
        return cached.get("points", []) if cached else []
