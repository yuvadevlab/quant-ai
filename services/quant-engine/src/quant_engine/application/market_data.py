"""Market-data use cases exposed to HTTP route handlers."""

from __future__ import annotations

from typing import Any

from quant_engine.infrastructure.market_data.delayed_quotes import (
    fetch_delayed_indices as _fetch_delayed_indices,
)
from quant_engine.infrastructure.market_data.index_history import (
    get_index_history as _get_index_history,
)
from quant_engine.infrastructure.market_data.index_history import (
    get_index_summary as _get_index_summary,
)
from quant_engine.infrastructure.market_data.index_quotes import (
    get_latest_prices as _get_latest_prices,
)
from quant_engine.infrastructure.market_data.index_quotes import (
    load_index_data as _load_index_data,
)
from quant_engine.infrastructure.market_data.index_quotes import (
    load_intraday_index_data as _load_intraday_index_data,
)


def fetch_delayed_indices() -> tuple[str, list[dict[str, Any]]]:
    return _fetch_delayed_indices()


def get_latest_prices(symbols: list[str] | None = None) -> dict[str, float]:
    return _get_latest_prices(symbols)


def load_index_data() -> tuple[dict[str, Any], float]:
    return _load_index_data()


def load_intraday_index_data() -> dict[str, Any]:
    return _load_intraday_index_data()


def get_index_history(
    symbol: str = "NIFTY",
    days: int = 60,
    range_key: str | None = None,
    interval_key: str | None = None,
) -> list[dict[str, Any]]:
    return _get_index_history(symbol, days, range_key, interval_key)


def get_index_summary(symbol: str = "NIFTY") -> dict[str, float] | None:
    return _get_index_summary(symbol)
