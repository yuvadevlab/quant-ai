"""Option-chain summary analytics: PCR, Max Pain, ATM straddle, and expected move."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class StrikeRow:
    strike: float
    ce_oi: float
    pe_oi: float
    ce_volume: float = 0.0
    pe_volume: float = 0.0
    ce_ltp: float | None = None
    pe_ltp: float | None = None


def summarize_option_chain(
    spot: float, rows: list[StrikeRow]
) -> dict[str, float | None]:
    """Compute PCR (OI & volume), Max Pain strike, ATM straddle, and expected move %."""
    if not rows or spot <= 0:
        return {
            "pcr_oi": None,
            "pcr_volume": None,
            "max_pain": None,
            "atm_strike": None,
            "atm_straddle": None,
            "expected_move_pct": None,
        }

    total_ce_oi = sum(r.ce_oi for r in rows)
    total_pe_oi = sum(r.pe_oi for r in rows)
    total_ce_vol = sum(r.ce_volume for r in rows)
    total_pe_vol = sum(r.pe_volume for r in rows)

    pcr_oi = round(total_pe_oi / total_ce_oi, 4) if total_ce_oi > 0 else None
    pcr_volume = round(total_pe_vol / total_ce_vol, 4) if total_ce_vol > 0 else None

    min_pain = float("inf")
    max_pain_strike: float | None = None
    for candidate in rows:
        k = candidate.strike
        loss = 0.0
        for r in rows:
            if k > r.strike:
                loss += (k - r.strike) * r.ce_oi
            elif k < r.strike:
                loss += (r.strike - k) * r.pe_oi
        if loss < min_pain:
            min_pain = loss
            max_pain_strike = k

    atm_row = min(rows, key=lambda r: abs(r.strike - spot))
    atm_straddle: float | None = None
    expected_move_pct: float | None = None
    if atm_row.ce_ltp is not None and atm_row.pe_ltp is not None:
        atm_straddle = round(atm_row.ce_ltp + atm_row.pe_ltp, 4)
        expected_move_pct = round((atm_straddle * 0.85 / spot) * 100.0, 4)

    return {
        "pcr_oi": pcr_oi,
        "pcr_volume": pcr_volume,
        "max_pain": max_pain_strike,
        "atm_strike": atm_row.strike,
        "atm_straddle": atm_straddle,
        "expected_move_pct": expected_move_pct,
    }
