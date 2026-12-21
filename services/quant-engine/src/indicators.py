"""Causal indicator primitives (zero look-ahead) for QuantAI.

"""

from __future__ import annotations

import numpy as np


def ema(values: list[float], period: int) -> list[float]:
    """Exponential moving average computed strictly causally."""
    if period <= 0:
        raise ValueError("period must be positive")
    if not values:
        return []
    alpha = 2.0 / (period + 1.0)
    out = [float(values[0])]
    for price in values[1:]:
        out.append(alpha * float(price) + (1.0 - alpha) * out[-1])
    return out


def atr_rma(
    highs: list[float], lows: list[float], closes: list[float], period: int = 14
) -> list[float]:
    """Wilder's RMA-smoothed Average True Range computed strictly causally."""
    n = len(closes)
    if n == 0 or not (len(highs) == len(lows) == n):
        raise ValueError("OHLC arrays must be non-empty and equal length")
    if period <= 0:
        raise ValueError("period must be positive")

    tr = np.zeros(n, dtype=float)
    tr[0] = highs[0] - lows[0]
    for i in range(1, n):
        tr[i] = max(
            highs[i] - lows[i],
            abs(highs[i] - closes[i - 1]),
            abs(lows[i] - closes[i - 1]),
        )

    alpha = 1.0 / period
    out = np.zeros(n, dtype=float)
    out[0] = tr[0]
    for i in range(1, n):
        out[i] = alpha * tr[i] + (1.0 - alpha) * out[i - 1]
    return [round(float(v), 6) for v in out]
