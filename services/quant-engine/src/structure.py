"""Causal fractal swing pivots, BOS/CHoCH structure breaks, and Fair Value Gap detection."""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum


class PivotKind(str, Enum):
    HIGH = "H"
    LOW = "L"


class StructureBreakType(str, Enum):
    BOS = "BOS"
    CHOCH = "CHOCH"


class TrendDirection(str, Enum):
    BULL = "bull"
    BEAR = "bear"


@dataclass(frozen=True)
class OhlcBar:
    ts: str
    open: float
    high: float
    low: float
    close: float
    volume: float = 0.0


def detect_swings(bars: list[OhlcBar], width: int = 2) -> list[dict]:
    """Detect fractal pivots; each pivot is only known `width` bars later (`confirmed_at_index`)."""
    if width <= 0 or len(bars) < 2 * width + 1:
        return []

    pivots: list[dict] = []
    last_high: float | None = None
    last_low: float | None = None

    for i in range(width, len(bars) - width):
        window = bars[i - width : i + width + 1]
        bar = bars[i]
        confirmed_idx = i + width

        if bar.high == max(w.high for w in window):
            label = (
                "H" if last_high is None else ("HH" if bar.high > last_high else "LH")
            )
            last_high = bar.high
            pivots.append(
                {
                    "index": i,
                    "confirmed_at_index": confirmed_idx,
                    "ts": bar.ts,
                    "confirmed_at": bars[confirmed_idx].ts,
                    "kind": PivotKind.HIGH.value,
                    "label": label,
                    "price": round(bar.high, 4),
                }
            )

        if bar.low == min(w.low for w in window):
            label = (
                "L" if last_low is None else ("HL" if bar.low > last_low else "LL")
            )
            last_low = bar.low
            pivots.append(
                {
                    "index": i,
                    "confirmed_at_index": confirmed_idx,
                    "ts": bar.ts,
                    "confirmed_at": bars[confirmed_idx].ts,
                    "kind": PivotKind.LOW.value,
                    "label": label,
                    "price": round(bar.low, 4),
                }
            )

    return pivots


def detect_structure_events(bars: list[OhlcBar], width: int = 2) -> dict:
    """Walk closes causally against already-confirmed pivots to emit BOS / CHoCH."""
    pivots = sorted(detect_swings(bars, width), key=lambda p: p["confirmed_at_index"])
    events: list[dict] = []
    trend = 0
    active_high: dict | None = None
    active_low: dict | None = None
    used_high_idx: int | None = None
    used_low_idx: int | None = None
    p_idx = 0

    for i, bar in enumerate(bars):
        while p_idx < len(pivots) and pivots[p_idx]["confirmed_at_index"] <= i:
            p = pivots[p_idx]
            if p["kind"] == PivotKind.HIGH.value:
                active_high = p
            else:
                active_low = p
            p_idx += 1

        if (
            active_high is not None
            and bar.close > active_high["price"]
            and used_high_idx != active_high["index"]
        ):
            ev_type = StructureBreakType.CHOCH if trend < 0 else StructureBreakType.BOS
            events.append(
                {
                    "index": i,
                    "ts": bar.ts,
                    "type": ev_type.value,
                    "direction": TrendDirection.BULL.value,
                    "level": active_high["price"],
                }
            )
            trend = 1
            used_high_idx = active_high["index"]
        elif (
            active_low is not None
            and bar.close < active_low["price"]
            and used_low_idx != active_low["index"]
        ):
            ev_type = StructureBreakType.CHOCH if trend > 0 else StructureBreakType.BOS
            events.append(
                {
                    "index": i,
                    "ts": bar.ts,
                    "type": ev_type.value,
                    "direction": TrendDirection.BEAR.value,
                    "level": active_low["price"],
                }
            )
            trend = -1
            used_low_idx = active_low["index"]

    bias = "bullish" if trend > 0 else "bearish" if trend < 0 else "neutral"
    return {"bias": bias, "pivots": pivots, "events": events}


def detect_fvgs(bars: list[OhlcBar]) -> list[dict]:
    """Detect three-candle Fair Value Gaps and track subsequent touch/fill status."""
    gaps: list[dict] = []
    for i in range(2, len(bars)):
        prev2 = bars[i - 2]
        curr = bars[i]
        if curr.low > prev2.high:
            lo, hi, direction = prev2.high, curr.low, TrendDirection.BULL.value
        elif curr.high < prev2.low:
            lo, hi, direction = curr.high, prev2.low, TrendDirection.BEAR.value
        else:
            continue

        after = bars[i + 1 :]
        if direction == TrendDirection.BULL.value:
            touched = any(b.low <= hi for b in after)
            filled = any(b.low <= lo for b in after)
        else:
            touched = any(b.high >= lo for b in after)
            filled = any(b.high >= hi for b in after)

        gaps.append(
            {
                "index": i,
                "ts": curr.ts,
                "direction": direction,
                "lo": round(lo, 4),
                "hi": round(hi, 4),
                "status": "filled" if filled else "touched" if touched else "untouched",
            }
        )
    return gaps
