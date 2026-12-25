"""QuantAI Python FastAPI compute engine (:8003)."""

from __future__ import annotations

import json
from pathlib import Path
import os
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from devlab_auth import DevLabAuth, require_app_access, set_devlab_auth
from pydantic import BaseModel, Field

from backtest import BacktestBar, TradeMode, TradeSignal, SignalSide, run_backtest
from delayed_quotes import fetch_delayed_indices
from indicators import atr_rma, ema
from option_chain import StrikeRow, summarize_option_chain
from options_math import OptionSide, black76_greeks, solve_implied_volatility
from scanner import (
    estimate_option_prices,
    get_index_history,
    get_index_summary,
    get_latest_prices,
    scan_market_setups,
)
from structure import OhlcBar, detect_fvgs, detect_structure_events

ROOT_PACKAGE_JSON = Path(__file__).resolve().parents[3] / "package.json"
APP_ID = json.loads(ROOT_PACKAGE_JSON.read_text())["name"]
PORTAL_API_URL = os.getenv("DEVLAB_PORTAL_API_URL", "http://localhost:4000")

set_devlab_auth(DevLabAuth(portal_url=PORTAL_API_URL, required_app_id=APP_ID))
_auth_guard = [Depends(require_app_access(APP_ID))]

app = FastAPI(title="QuantAI Compute Engine", version="2.0.0")


class HealthResponse(BaseModel):
    status: str
    service: str
    port: int
    checks: dict[str, str]


class EmaRequest(BaseModel):
    values: list[float] = Field(min_length=1)
    period: int = Field(gt=0)


class AtrRequest(BaseModel):
    highs: list[float] = Field(min_length=1)
    lows: list[float] = Field(min_length=1)
    closes: list[float] = Field(min_length=1)
    period: int = Field(default=14, gt=0)


class OptionGreeksRequest(BaseModel):
    forward: float = Field(gt=0)
    strike: float = Field(gt=0)
    time_to_expiry_years: float = Field(gt=0)
    risk_free_rate: float = 0.065
    sigma: Optional[float] = Field(default=None, gt=0)
    market_price: Optional[float] = Field(default=None, gt=0)
    side: OptionSide


class BarPayload(BaseModel):
    ts: str
    open: float
    high: float
    low: float
    close: float
    volume: float = 0.0


class StructureRequest(BaseModel):
    bars: list[BarPayload] = Field(min_length=5)
    pivot_width: int = Field(default=2, ge=1, le=10)


class StrikePayload(BaseModel):
    strike: float = Field(gt=0)
    ce_oi: float = Field(ge=0)
    pe_oi: float = Field(ge=0)
    ce_volume: float = Field(default=0.0, ge=0)
    pe_volume: float = Field(default=0.0, ge=0)
    ce_ltp: Optional[float] = Field(default=None, ge=0)
    pe_ltp: Optional[float] = Field(default=None, ge=0)


class OptionChainSummaryRequest(BaseModel):
    spot: float = Field(gt=0)
    rows: list[StrikePayload] = Field(min_length=1)


class TradeSignalPayload(BaseModel):
    signal_index: int = Field(ge=0)
    side: SignalSide
    stop_loss: float = Field(gt=0)
    target: float = Field(gt=0)
    max_hold_bars: int = Field(default=20, ge=1, le=500)


class BacktestRequest(BaseModel):
    bars: list[BarPayload] = Field(min_length=2)
    signals: list[TradeSignalPayload] = Field(min_length=1)
    mode: TradeMode = TradeMode.INTRADAY
    notional_inr: float = Field(default=100_000.0, gt=0)


@app.get("/health", response_model=HealthResponse)
def health(deep: bool = Query(default=False)) -> HealthResponse:
    checks = {"numpy": "ok" if deep else "skipped"}
    return HealthResponse(
        status="ok",
        service=f"{APP_ID}-engine",
        port=int(os.getenv("QUANT_ENGINE_PORT", "8003")),
        checks=checks,
    )


class ScanRequest(BaseModel):
    min_risk_reward: float = Field(default=1.5, ge=0.5, le=10.0)
    max_calls: int = Field(default=6, ge=1, le=12)


class ContractQuoteItem(BaseModel):
    symbol: str = Field(min_length=3)
    expiry: str = ""


class EstimateOptionPricesRequest(BaseModel):
    contracts: list[ContractQuoteItem] = Field(min_length=1)


@app.get("/market/delayed-indices")
def delayed_indices() -> dict[str, object]:
    """Personal-research delayed benchmark index quotes (never disguised as live)."""
    freshness, items = fetch_delayed_indices()
    return {"freshness": freshness, "indices": items}


@app.get("/market/latest-prices")
def latest_prices(symbols: str | None = Query(default=None)) -> dict[str, object]:
    """Returns latest cached close prices for watchlist symbols."""
    parsed = (
        [s.strip().upper() for s in symbols.split(",") if s.strip()]
        if symbols
        else None
    )
    prices = get_latest_prices(parsed)
    return {"freshness": "DELAYED" if prices else "UNAVAILABLE", "prices": prices}


@app.get("/market/index-history")
def index_history(
    symbol: str = Query(default="NIFTY"),
    days: int = Query(default=60, ge=10, le=180),
    range_key: str | None = Query(default=None, alias="range"),
    interval: str | None = Query(default=None),
) -> dict[str, object]:
    """Returns cached delayed OHLCV bars for an index across selectable chart ranges and intervals."""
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


@app.post("/compute/scan")
def compute_scan(payload: ScanRequest) -> dict[str, object]:
    """Runs deterministic EMA/ATR/structure swing setup scan on delayed OHLCV bars."""
    setups = scan_market_setups(
        min_risk_reward=payload.min_risk_reward,
        max_calls=payload.max_calls,
    )
    return {
        "freshness": "DELAYED" if setups else "UNAVAILABLE",
        "count": len(setups),
        "setups": setups,
    }


@app.post("/compute/estimate-option-prices")
def compute_estimate_option_prices(
    payload: EstimateOptionPricesRequest,
) -> dict[str, object]:
    """Re-prices active option contracts using delayed index spot, INDIA VIX, and remaining DTE."""
    estimates = estimate_option_prices(
        [{"symbol": c.symbol, "expiry": c.expiry} for c in payload.contracts]
    )
    return {
        "freshness": "ESTIMATED" if estimates else "UNAVAILABLE",
        "estimates": estimates,
    }


@app.post("/compute/ema", dependencies=_auth_guard)
def compute_ema(payload: EmaRequest) -> dict[str, list[float]]:
    return {"ema": [round(v, 6) for v in ema(payload.values, payload.period)]}


@app.post("/compute/atr", dependencies=_auth_guard)
def compute_atr(payload: AtrRequest) -> dict[str, list[float]]:
    try:
        return {
            "atr": atr_rma(payload.highs, payload.lows, payload.closes, payload.period)
        }
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/compute/structure", dependencies=_auth_guard)
def compute_structure(payload: StructureRequest) -> dict:
    bars = [OhlcBar(**b.model_dump()) for b in payload.bars]
    result = detect_structure_events(bars, width=payload.pivot_width)
    result["fvgs"] = detect_fvgs(bars)
    return result


@app.post("/compute/options/greeks", dependencies=_auth_guard)
def compute_options_greeks(payload: OptionGreeksRequest) -> dict[str, float | None]:
    sigma = payload.sigma
    if sigma is None:
        if payload.market_price is None:
            raise HTTPException(
                status_code=400, detail="Provide either sigma or market_price"
            )
        sigma = solve_implied_volatility(
            payload.market_price,
            payload.forward,
            payload.strike,
            payload.time_to_expiry_years,
            payload.risk_free_rate,
            payload.side,
        )
        if sigma is None:
            raise HTTPException(
                status_code=422, detail="Could not solve implied volatility"
            )

    greeks = black76_greeks(
        payload.forward,
        payload.strike,
        payload.time_to_expiry_years,
        payload.risk_free_rate,
        sigma,
        payload.side,
    )
    return {"iv": sigma, **greeks}


@app.post("/compute/options/chain-summary", dependencies=_auth_guard)
def compute_option_chain_summary(
    payload: OptionChainSummaryRequest,
) -> dict[str, float | None]:
    rows = [StrikeRow(**r.model_dump()) for r in payload.rows]
    return summarize_option_chain(payload.spot, rows)


@app.post("/compute/backtest", dependencies=_auth_guard)
def compute_backtest(payload: BacktestRequest) -> dict:
    bars = [
        BacktestBar(ts=b.ts, open=b.open, high=b.high, low=b.low, close=b.close)
        for b in payload.bars
    ]
    signals = [TradeSignal(**s.model_dump()) for s in payload.signals]
    return run_backtest(
        bars=bars,
        signals=signals,
        mode=payload.mode,
        notional_inr=payload.notional_inr,
    )
