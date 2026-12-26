"""Delayed personal-research Indian index quotes via batched yfinance with rate-limit guards."""

from __future__ import annotations

import logging
import time
from datetime import UTC, datetime
from typing import Any
from zoneinfo import ZoneInfo

import pandas as pd
import yfinance as yf

IST = ZoneInfo("Asia/Kolkata")

INDEX_TICKERS: tuple[tuple[str, str, str], ...] = (
    ("NIFTY", "NIFTY 50", "^NSEI"),
    ("BANKNIFTY", "NIFTY BANK", "^NSEBANK"),
    ("SENSEX", "BSE SENSEX", "^BSESN"),
    ("INDIAVIX", "INDIA VIX", "^INDIAVIX"),
)

_OPEN_MARKET_TTL_SECONDS = 300.0  # 5 min during IST trading session
_CLOSED_MARKET_TTL_SECONDS = 3600.0  # 60 min outside IST trading session
_FAILURE_COOLDOWN_SECONDS = 600.0  # 10 min circuit-breaker cooldown on errors/429
_logger = logging.getLogger(__name__)

_cache: dict[str, Any] = {
    "ts": 0.0,
    "cooldown_until": 0.0,
    "items": [],
    "freshness": "UNAVAILABLE",
}


def _is_ist_market_open(now_utc: datetime) -> bool:
    ist_now = now_utc.astimezone(IST)
    if ist_now.weekday() >= 5:
        return False
    minutes = ist_now.hour * 60 + ist_now.minute
    return (9 * 60 + 15) <= minutes <= (15 * 60 + 30)


def fetch_delayed_indices() -> tuple[str, list[dict[str, Any]]]:
    """Returns (freshness, indices) using a single batched yfinance call with caching and cooldown."""
    now = time.time()
    now_utc = datetime.now(UTC)
    ttl = _OPEN_MARKET_TTL_SECONDS if _is_ist_market_open(now_utc) else _CLOSED_MARKET_TTL_SECONDS

    cached_items: list[dict[str, Any]] = _cache["items"]
    if cached_items and (now - float(_cache["ts"])) < ttl:
        return str(_cache["freshness"]), list(cached_items)

    # Circuit breaker: avoid hammering Yahoo during rate-limit/upstream outage cooldown
    if now < float(_cache["cooldown_until"]):
        fallback_freshness = "STALE" if cached_items else "UNAVAILABLE"
        return fallback_freshness, list(cached_items)

    symbols = [ticker for _, _, ticker in INDEX_TICKERS]
    ingested_at = now_utc.isoformat()
    results: list[dict[str, Any]] = []

    try:
        frame = yf.download(
            tickers=symbols,
            period="5d",
            interval="1d",
            group_by="ticker",
            auto_adjust=False,
            progress=False,
            threads=False,
        )
        if frame is None or frame.empty:
            raise ValueError("Empty yfinance download frame")

        for symbol, name, ticker_symbol in INDEX_TICKERS:
            if isinstance(frame.columns, pd.MultiIndex):
                if ticker_symbol not in frame.columns.get_level_values(0):
                    continue
                sub = frame[ticker_symbol].dropna(subset=["Close"])
            else:
                sub = frame.dropna(subset=["Close"])

            if sub.empty:
                continue

            last_price = float(sub["Close"].iloc[-1])
            prev_close = float(sub["Close"].iloc[-2]) if len(sub) >= 2 else last_price
            change = last_price - prev_close
            change_pct = (change / prev_close * 100.0) if prev_close else 0.0
            source_ts = sub.index[-1].to_pydatetime().astimezone(UTC).isoformat()

            results.append(
                {
                    "symbol": symbol,
                    "name": name,
                    "last": round(last_price, 2),
                    "change": round(change, 2),
                    "changePct": round(change_pct, 2),
                    "previousClose": round(prev_close, 2),
                    "sourceTs": source_ts,
                    "ingestedAt": ingested_at,
                }
            )
    except Exception:
        _logger.exception("Yahoo Finance delayed quote fetch failed; using cached data")
        _cache["cooldown_until"] = now + _FAILURE_COOLDOWN_SECONDS
        fallback_freshness = "STALE" if cached_items else "UNAVAILABLE"
        return fallback_freshness, list(cached_items)

    if results:
        _cache["ts"] = now
        _cache["cooldown_until"] = 0.0
        _cache["items"] = results
        _cache["freshness"] = "DELAYED"
        return "DELAYED", list(results)

    _cache["cooldown_until"] = now + _FAILURE_COOLDOWN_SECONDS
    fallback_freshness = "STALE" if cached_items else "UNAVAILABLE"
    return fallback_freshness, list(cached_items)
