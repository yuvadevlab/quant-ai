"""Canonical Black-76 option pricing, Greeks, and implied volatility solver.

"""

from __future__ import annotations

import math
from enum import Enum
from typing import Optional

from scipy.optimize import brentq
from scipy.stats import norm


class OptionSide(str, Enum):
    """Option contract side."""

    CALL = "CE"
    PUT = "PE"


def black76_price(
    forward: float,
    strike: float,
    time_to_expiry_years: float,
    risk_free_rate: float,
    sigma: float,
    side: OptionSide,
) -> float:
    """Compute theoretical Black-76 option price."""
    if time_to_expiry_years <= 0 or sigma <= 0 or forward <= 0 or strike <= 0:
        intrinsic = (
            max(0.0, forward - strike)
            if side == OptionSide.CALL
            else max(0.0, strike - forward)
        )
        return intrinsic * math.exp(-risk_free_rate * max(time_to_expiry_years, 0.0))

    sqrt_t = math.sqrt(time_to_expiry_years)
    d1 = (math.log(forward / strike) + 0.5 * sigma * sigma * time_to_expiry_years) / (
        sigma * sqrt_t
    )
    d2 = d1 - sigma * sqrt_t
    discount = math.exp(-risk_free_rate * time_to_expiry_years)

    if side == OptionSide.CALL:
        return discount * (forward * norm.cdf(d1) - strike * norm.cdf(d2))
    return discount * (strike * norm.cdf(-d2) - forward * norm.cdf(-d1))


def black76_greeks(
    forward: float,
    strike: float,
    time_to_expiry_years: float,
    risk_free_rate: float,
    sigma: float,
    side: OptionSide,
) -> dict[str, float]:
    """Compute Black-76 price and Greeks (theta per calendar day, vega per 1% IV)."""
    if time_to_expiry_years <= 0 or sigma <= 0 or forward <= 0 or strike <= 0:
        return {"price": 0.0, "delta": 0.0, "gamma": 0.0, "theta": 0.0, "vega": 0.0}

    sqrt_t = math.sqrt(time_to_expiry_years)
    d1 = (math.log(forward / strike) + 0.5 * sigma * sigma * time_to_expiry_years) / (
        sigma * sqrt_t
    )
    d2 = d1 - sigma * sqrt_t
    discount = math.exp(-risk_free_rate * time_to_expiry_years)
    pdf_d1 = norm.pdf(d1)

    if side == OptionSide.CALL:
        price = discount * (forward * norm.cdf(d1) - strike * norm.cdf(d2))
        delta = discount * norm.cdf(d1)
    else:
        price = discount * (strike * norm.cdf(-d2) - forward * norm.cdf(-d1))
        delta = -discount * norm.cdf(-d1)

    gamma = discount * pdf_d1 / (forward * sigma * sqrt_t)
    vega = discount * forward * pdf_d1 * sqrt_t * 0.01
    theta_annual = (
        -discount * forward * pdf_d1 * sigma / (2.0 * sqrt_t)
        + risk_free_rate * price
    )
    return {
        "price": round(float(price), 4),
        "delta": round(float(delta), 6),
        "gamma": round(float(gamma), 6),
        "theta": round(float(theta_annual / 365.0), 4),
        "vega": round(float(vega), 4),
    }


def solve_implied_volatility(
    market_price: float,
    forward: float,
    strike: float,
    time_to_expiry_years: float,
    risk_free_rate: float,
    side: OptionSide,
    low: float = 0.005,
    high: float = 5.0,
) -> Optional[float]:
    """Solve Black-76 implied volatility via Brent's method; returns None if infeasible."""
    if market_price <= 0 or time_to_expiry_years <= 0 or forward <= 0 or strike <= 0:
        return None

    def objective(sigma: float) -> float:
        return (
            black76_price(
                forward, strike, time_to_expiry_years, risk_free_rate, sigma, side
            )
            - market_price
        )

    f_low = objective(low)
    f_high = objective(high)
    if f_low * f_high > 0:
        return None

    return round(float(brentq(objective, low, high, xtol=1e-6)), 6)
