"""Unit tests for the local JSON fixture option-chain extractor."""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest

ENGINE_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ENGINE_DIR / "src"))

from option_chain_fixture import JsonFixtureOptionChainLoader  # noqa: E402

SAMPLE_FIXTURE = ENGINE_DIR / "fixtures" / "sample_nifty_options_chain.json"


def test_loads_and_enriches_sample_fixture() -> None:
    chain = JsonFixtureOptionChainLoader(SAMPLE_FIXTURE).load_chain()

    assert chain.data_source == "SAMPLE_FIXTURE"
    assert chain.is_live_market_data is False
    assert chain.underlying == "NIFTY"
    assert len(chain.strikes) == 5

    atm = next(row for row in chain.strikes if row.strike == 25450)
    assert atm.ce.side == "CE"
    assert atm.pe.side == "PE"
    assert atm.ce.iv is not None and 0.01 < atm.ce.iv < 1.0
    assert atm.ce.delta is not None and 0.35 < atm.ce.delta < 0.7
    assert atm.pe.delta is not None and -0.7 < atm.pe.delta < -0.35
    assert atm.ce.vega is not None and atm.ce.vega > 0

    assert chain.summary["atm_strike"] == 25450.0
    assert chain.summary["atm_straddle"] == pytest.approx(126.4 + 129.1, rel=1e-4)
    assert chain.summary["pcr_oi"] is not None and chain.summary["pcr_oi"] > 0


def test_missing_fixture_raises_file_not_found(tmp_path: Path) -> None:
    with pytest.raises(FileNotFoundError):
        JsonFixtureOptionChainLoader(tmp_path / "missing.json").load_chain()


def test_invalid_fixture_missing_fields_raises_value_error(tmp_path: Path) -> None:
    bad = tmp_path / "bad.json"
    bad.write_text(json.dumps({"underlying": "NIFTY"}), encoding="utf-8")
    with pytest.raises(ValueError, match="missing required fields"):
        JsonFixtureOptionChainLoader(bad).load_chain()
