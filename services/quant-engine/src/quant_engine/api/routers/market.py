"""Public market-data HTTP routes."""

from fastapi import APIRouter, Query

from quant_engine.application.market_data import (
    fetch_delayed_indices,
    get_index_history,
    get_index_summary,
    get_latest_prices,
)

router = APIRouter()


@router.get("/market/delayed-indices")
def delayed_indices() -> dict[str, object]:
    """Returns delayed benchmark quotes and their freshness state."""
    freshness, items = fetch_delayed_indices()
    return {"freshness": freshness, "indices": items}


@router.get("/market/latest-prices")
def latest_prices(symbols: str | None = Query(default=None)) -> dict[str, object]:
    """Returns latest cached close prices for watchlist symbols."""
    parsed = (
        [symbol.strip().upper() for symbol in symbols.split(",") if symbol.strip()]
        if symbols
        else None
    )
    prices = get_latest_prices(parsed)
    return {"freshness": "DELAYED" if prices else "UNAVAILABLE", "prices": prices}


@router.get("/market/index-history")
def index_history(
    symbol: str = Query(default="NIFTY"),
    days: int = Query(default=60, ge=10, le=180),
    range_key: str | None = Query(default=None, alias="range"),
    interval: str | None = Query(default=None),
) -> dict[str, object]:
    """Returns delayed OHLCV points and a benchmark summary."""
    points = get_index_history(
        symbol=symbol,
        days=days,
        range_key=range_key,
        interval_key=interval,
    )
    summary = get_index_summary(symbol=symbol)
    return {
        "symbol": symbol.upper(),
        "range": (range_key or "3M").upper(),
        "interval": interval,
        "freshness": "DELAYED" if points else "UNAVAILABLE",
        "points": points,
        "summary": summary,
    }
