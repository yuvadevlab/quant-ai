"""Yahoo Finance index-quote adapter."""

from __future__ import annotations

import logging
import time
from typing import Any

import pandas as pd
import yfinance as yf

from quant_engine.domain.market_catalog import INDEX_OPTIONS_WATCHLIST
from quant_engine.infrastructure.market_data.yahoo_symbols import TICKERS_BY_SYMBOL, VIX_TICKER

_SCAN_CACHE_TTL = 600.0
_INTRADAY_CACHE_TTL = 180.0
_SCAN_COOLDOWN = 600.0
_scan_cache: dict[str, Any] = {"ts": 0.0, "cooldown_until": 0.0, "quotes": {}, "vix": 14.0}
_intraday_cache: dict[str, Any] = {"ts": 0.0, "cooldown_until": 0.0, "quotes": {}}
_logger = logging.getLogger(__name__)


def load_index_data() -> tuple[dict[str, pd.DataFrame], float]:
    """Download and cache delayed index bars with the INDIA VIX proxy."""
    now = time.time()
    cached_quotes: dict[str, pd.DataFrame] = _scan_cache["quotes"]
    cached_vix: float = float(_scan_cache["vix"])
    if cached_quotes and (now - float(_scan_cache["ts"])) < _SCAN_CACHE_TTL:
        return cached_quotes, cached_vix
    if now < float(_scan_cache["cooldown_until"]):
        return cached_quotes, cached_vix

    tickers = [TICKERS_BY_SYMBOL[instrument.symbol] for instrument in INDEX_OPTIONS_WATCHLIST]
    tickers.append(VIX_TICKER)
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
        for instrument in INDEX_OPTIONS_WATCHLIST:
            ticker = TICKERS_BY_SYMBOL[instrument.symbol]
            if isinstance(
                frame.columns, pd.MultiIndex
            ) and ticker in frame.columns.get_level_values(0):
                sub = frame[ticker].dropna(subset=["Open", "High", "Low", "Close"])
                if len(sub) >= 30:
                    parsed[instrument.symbol] = sub

        vix_val = cached_vix
        if isinstance(
            frame.columns, pd.MultiIndex
        ) and VIX_TICKER in frame.columns.get_level_values(0):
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
        _logger.exception("Yahoo Finance index quote fetch failed; returning cached data")
        _scan_cache["cooldown_until"] = now + _SCAN_COOLDOWN
        return cached_quotes, cached_vix


def get_latest_prices(symbols: list[str] | None = None) -> dict[str, float]:
    """Returns latest close prices for benchmark indices."""
    data, _ = load_index_data()
    out: dict[str, float] = {}
    targets = symbols if symbols else list(data.keys())
    for sym in targets:
        df = data.get(sym)
        if df is not None and not df.empty:
            out[sym] = round(float(df["Close"].iloc[-1]), 2)
    return out


def load_intraday_index_data() -> dict[str, pd.DataFrame]:
    """Download and cache 15-minute intraday index bars for intraday signal generation."""
    now = time.time()
    cached_quotes: dict[str, pd.DataFrame] = _intraday_cache["quotes"]
    if cached_quotes and (now - float(_intraday_cache["ts"])) < _INTRADAY_CACHE_TTL:
        return cached_quotes
    if now < float(_intraday_cache["cooldown_until"]):
        return cached_quotes

    tickers = [TICKERS_BY_SYMBOL[instrument.symbol] for instrument in INDEX_OPTIONS_WATCHLIST]
    try:
        frame = yf.download(
            tickers=tickers,
            period="5d",
            interval="15m",
            group_by="ticker",
            auto_adjust=False,
            progress=False,
            threads=False,
        )
        if frame is None or frame.empty:
            raise ValueError("Empty yfinance intraday frame")

        parsed: dict[str, pd.DataFrame] = {}
        for instrument in INDEX_OPTIONS_WATCHLIST:
            ticker = TICKERS_BY_SYMBOL[instrument.symbol]
            if isinstance(
                frame.columns, pd.MultiIndex
            ) and ticker in frame.columns.get_level_values(0):
                sub = frame[ticker].dropna(subset=["Open", "High", "Low", "Close"])
                if len(sub) >= 30:
                    parsed[instrument.symbol] = sub

        if parsed:
            _intraday_cache["ts"] = now
            _intraday_cache["cooldown_until"] = 0.0
            _intraday_cache["quotes"] = parsed
        return parsed
    except Exception:
        _logger.exception("Yahoo Finance intraday fetch failed; returning cached data")
        _intraday_cache["cooldown_until"] = now + _SCAN_COOLDOWN
        return cached_quotes
