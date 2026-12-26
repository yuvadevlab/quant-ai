"""Compute HTTP routes and their authorization boundary."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from fastapi import APIRouter, Depends, HTTPException

from quant_engine.api.schemas import (
    AtrRequest,
    BacktestRequest,
    EmaRequest,
    EstimateOptionPricesRequest,
    OptionChainSummaryRequest,
    OptionGreeksRequest,
    ScanRequest,
    StructureRequest,
)
from quant_engine.application.computations import (
    analyze_structure,
    calculate_atr,
    calculate_ema,
    calculate_option_greeks,
    run_backtest_use_case,
    summarize_chain,
)
from quant_engine.application.scanner import estimate_option_prices, scan_market_setups


def create_compute_router(auth_dependency: Callable[..., Any]) -> APIRouter:
    router = APIRouter()
    protected_router = APIRouter(dependencies=[Depends(auth_dependency)])

    @router.post("/compute/scan")
    def compute_scan(payload: ScanRequest) -> dict[str, object]:
        setups = scan_market_setups(
            min_risk_reward=payload.min_risk_reward,
            max_calls=payload.max_calls,
        )
        return {
            "freshness": "DELAYED" if setups else "UNAVAILABLE",
            "count": len(setups),
            "setups": setups,
        }

    @router.post("/compute/estimate-option-prices")
    def compute_estimate_option_prices(
        payload: EstimateOptionPricesRequest,
    ) -> dict[str, object]:
        estimates = estimate_option_prices(
            [{"symbol": item.symbol, "expiry": item.expiry} for item in payload.contracts]
        )
        return {
            "freshness": "ESTIMATED" if estimates else "UNAVAILABLE",
            "estimates": estimates,
        }

    @protected_router.post("/compute/ema")
    def compute_ema(payload: EmaRequest) -> dict[str, list[float]]:
        return calculate_ema(payload.values, payload.period)

    @protected_router.post("/compute/atr")
    def compute_atr(payload: AtrRequest) -> dict[str, list[float]]:
        try:
            return calculate_atr(payload.highs, payload.lows, payload.closes, payload.period)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @protected_router.post("/compute/structure")
    def compute_structure(payload: StructureRequest) -> dict[str, Any]:
        return analyze_structure(
            [bar.model_dump() for bar in payload.bars],
            payload.pivot_width,
        )

    @protected_router.post("/compute/options/greeks")
    def compute_options_greeks(payload: OptionGreeksRequest) -> dict[str, float | None]:
        if payload.sigma is None and payload.market_price is None:
            raise HTTPException(status_code=400, detail="Provide either sigma or market_price")
        result = calculate_option_greeks(
            forward=payload.forward,
            strike=payload.strike,
            time_to_expiry_years=payload.time_to_expiry_years,
            risk_free_rate=payload.risk_free_rate,
            sigma=payload.sigma,
            market_price=payload.market_price,
            side=payload.side,
        )
        if result is None:
            raise HTTPException(status_code=422, detail="Could not solve implied volatility")
        return result

    @protected_router.post("/compute/options/chain-summary")
    def compute_option_chain_summary(
        payload: OptionChainSummaryRequest,
    ) -> dict[str, float | None]:
        return summarize_chain(
            payload.spot,
            [row.model_dump() for row in payload.rows],
        )

    @protected_router.post("/compute/backtest")
    def compute_backtest(payload: BacktestRequest) -> dict[str, Any]:
        return run_backtest_use_case(
            bars=[bar.model_dump() for bar in payload.bars],
            signals=[signal.model_dump() for signal in payload.signals],
            mode=payload.mode,
            notional_inr=payload.notional_inr,
        )

    router.include_router(protected_router)
    return router
