"""Market-data adapter behavior tests."""

import logging

import pandas as pd

from quant_engine.infrastructure.market_data import index_quotes


def test_index_quote_failure_logs_and_returns_cached_data(monkeypatch, caplog) -> None:
    cached_quotes = {"NIFTY": pd.DataFrame({"Close": [22000.0]})}
    monkeypatch.setitem(index_quotes._scan_cache, "ts", 0.0)
    monkeypatch.setitem(index_quotes._scan_cache, "cooldown_until", 0.0)
    monkeypatch.setitem(index_quotes._scan_cache, "quotes", cached_quotes)
    monkeypatch.setitem(index_quotes._scan_cache, "vix", 18.0)

    def fail_download(**kwargs):
        raise RuntimeError("provider unavailable")

    monkeypatch.setattr(index_quotes.yf, "download", fail_download)
    caplog.set_level(logging.ERROR)

    quotes, vix = index_quotes.load_index_data()

    assert quotes == cached_quotes
    assert vix == 18.0
    assert "Yahoo Finance index quote fetch failed" in caplog.text
