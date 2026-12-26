"""Validated request and response models for engine HTTP routes."""

from __future__ import annotations

from pydantic import BaseModel, Field

from quant_engine.domain.backtest import SignalSide, TradeMode
from quant_engine.domain.options_math import OptionSide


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
    sigma: float | None = Field(default=None, gt=0)
    market_price: float | None = Field(default=None, gt=0)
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
    ce_ltp: float | None = Field(default=None, ge=0)
    pe_ltp: float | None = Field(default=None, ge=0)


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


class ScanRequest(BaseModel):
    min_risk_reward: float = Field(default=1.5, ge=0.5, le=10.0)
    max_calls: int = Field(default=6, ge=1, le=12)


class ContractQuoteItem(BaseModel):
    symbol: str = Field(min_length=3)
    expiry: str = ""


class EstimateOptionPricesRequest(BaseModel):
    contracts: list[ContractQuoteItem] = Field(min_length=1)
