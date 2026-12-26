"""Modular local JSON fixture option-chain extractor, normalizer, and Greeks enricher.

Used for local learning and pipeline verification when live automated access is not
permitted. Every output explicitly preserves source provenance (`SAMPLE_FIXTURE`,
`is_live_market_data=False`) so sample data is never misrepresented as live prices.
"""

from __future__ import annotations

import json
import logging
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Protocol

from quant_engine.domain.option_chain import StrikeRow, summarize_option_chain
from quant_engine.domain.options_math import (
    OptionSide,
    black76_greeks,
    solve_implied_volatility,
)

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class NormalizedOptionLeg:
    side: str
    ltp: float | None
    bid: float | None
    ask: float | None
    volume: int
    oi: int
    iv: float | None
    delta: float | None
    gamma: float | None
    theta: float | None
    vega: float | None


@dataclass(frozen=True)
class NormalizedStrike:
    strike: float
    ce: NormalizedOptionLeg
    pe: NormalizedOptionLeg


@dataclass(frozen=True)
class NormalizedOptionChain:
    data_source: str
    is_live_market_data: bool
    underlying: str
    expiry: str
    captured_at: str
    spot: float
    days_to_expiry: float
    risk_free_rate: float
    strikes: tuple[NormalizedStrike, ...]
    summary: dict[str, float | None]

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


class OptionChainSource(Protocol):
    """Pluggable contract allowing future authorized feed adapters to drop in cleanly."""

    def load_chain(self) -> NormalizedOptionChain: ...


def _optional_float(value: Any) -> float | None:
    if value is None:
        return None
    try:
        parsed = float(value)
    except (TypeError, ValueError):
        return None
    return parsed if parsed >= 0 else None


def _normalize_leg(
    raw: dict[str, Any],
    *,
    side: OptionSide,
    spot: float,
    strike: float,
    time_to_expiry_years: float,
    risk_free_rate: float,
) -> NormalizedOptionLeg:
    ltp = _optional_float(raw.get("ltp"))
    bid = _optional_float(raw.get("bid"))
    ask = _optional_float(raw.get("ask"))
    volume = int(raw.get("volume", 0) or 0)
    oi = int(raw.get("oi", 0) or 0)

    iv = _optional_float(raw.get("iv"))
    if iv is None and ltp is not None and ltp > 0:
        iv = solve_implied_volatility(
            market_price=ltp,
            forward=spot,
            strike=strike,
            time_to_expiry_years=time_to_expiry_years,
            risk_free_rate=risk_free_rate,
            side=side,
        )

    greeks: dict[str, float] | None = None
    if iv is not None and iv > 0:
        greeks = black76_greeks(
            forward=spot,
            strike=strike,
            time_to_expiry_years=time_to_expiry_years,
            risk_free_rate=risk_free_rate,
            sigma=iv,
            side=side,
        )

    return NormalizedOptionLeg(
        side=side.value,
        ltp=ltp,
        bid=bid,
        ask=ask,
        volume=volume,
        oi=oi,
        iv=iv,
        delta=greeks["delta"] if greeks else None,
        gamma=greeks["gamma"] if greeks else None,
        theta=greeks["theta"] if greeks else None,
        vega=greeks["vega"] if greeks else None,
    )


class JsonFixtureOptionChainLoader:
    """Loads, validates, normalizes, and summarizes a local JSON options-chain fixture."""

    def __init__(self, fixture_path: str | Path) -> None:
        self.fixture_path = Path(fixture_path)

    def load_chain(self) -> NormalizedOptionChain:
        if not self.fixture_path.is_file():
            raise FileNotFoundError(f"Fixture file not found: {self.fixture_path}")

        logger.info("Loading options-chain fixture from %s", self.fixture_path)
        payload = json.loads(self.fixture_path.read_text(encoding="utf-8"))

        required = ("underlying", "expiry", "captured_at", "spot", "days_to_expiry", "strikes")
        missing = [key for key in required if key not in payload]
        if missing:
            raise ValueError(f"Fixture missing required fields: {', '.join(missing)}")

        spot = float(payload["spot"])
        days_to_expiry = float(payload["days_to_expiry"])
        if spot <= 0 or days_to_expiry <= 0:
            raise ValueError("Fixture 'spot' and 'days_to_expiry' must be positive numbers.")

        risk_free_rate = float(payload.get("risk_free_rate", 0.065))
        t_years = days_to_expiry / 365.0
        raw_strikes = payload["strikes"]
        if not isinstance(raw_strikes, list) or not raw_strikes:
            raise ValueError("Fixture 'strikes' must be a non-empty list.")

        normalized_strikes: list[NormalizedStrike] = []
        summary_rows: list[StrikeRow] = []

        for item in sorted(raw_strikes, key=lambda r: float(r["strike"])):
            strike = float(item["strike"])
            ce_leg = _normalize_leg(
                item.get("ce", {}),
                side=OptionSide.CALL,
                spot=spot,
                strike=strike,
                time_to_expiry_years=t_years,
                risk_free_rate=risk_free_rate,
            )
            pe_leg = _normalize_leg(
                item.get("pe", {}),
                side=OptionSide.PUT,
                spot=spot,
                strike=strike,
                time_to_expiry_years=t_years,
                risk_free_rate=risk_free_rate,
            )
            normalized_strikes.append(NormalizedStrike(strike=strike, ce=ce_leg, pe=pe_leg))
            summary_rows.append(
                StrikeRow(
                    strike=strike,
                    ce_oi=float(ce_leg.oi),
                    pe_oi=float(pe_leg.oi),
                    ce_volume=float(ce_leg.volume),
                    pe_volume=float(pe_leg.volume),
                    ce_ltp=ce_leg.ltp,
                    pe_ltp=pe_leg.ltp,
                )
            )

        summary = summarize_option_chain(spot=spot, rows=summary_rows)
        logger.info(
            "Normalized %d strikes for %s %s (source=%s, live=%s)",
            len(normalized_strikes),
            payload["underlying"],
            payload["expiry"],
            payload.get("data_source", "SAMPLE_FIXTURE"),
            False,
        )

        return NormalizedOptionChain(
            data_source=str(payload.get("data_source", "SAMPLE_FIXTURE")),
            # Always false for local fixtures to prevent misrepresenting sample data as live.
            is_live_market_data=False,
            underlying=str(payload["underlying"]),
            expiry=str(payload["expiry"]),
            captured_at=str(payload["captured_at"]),
            spot=spot,
            days_to_expiry=days_to_expiry,
            risk_free_rate=risk_free_rate,
            strikes=tuple(normalized_strikes),
            summary=summary,
        )
