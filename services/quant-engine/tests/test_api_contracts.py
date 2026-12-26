"""Public HTTP contract tests for the QuantAI engine."""

from fastapi.testclient import TestClient

from main import APP_ID, app
from quant_engine.app import create_app
from quant_engine.settings import EngineSettings


def test_shallow_health_response_contract() -> None:
    response = TestClient(app).get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": f"{APP_ID}-engine",
        "port": 8003,
        "checks": {"numpy": "skipped"},
    }


def test_compute_routes_remain_exposed() -> None:
    response = TestClient(app).get("/openapi.json")

    assert response.status_code == 200
    paths = response.json()["paths"]
    assert "/compute/ema" in paths
    assert "/compute/structure" in paths
    assert "/compute/options/greeks" in paths
    assert "/compute/backtest" in paths


def test_factory_injects_settings_and_protected_route_dependency() -> None:
    settings = EngineSettings("quant-ai", "http://portal.test", 8010)

    def unexpected_probe() -> tuple[str, list[dict[str, object]]]:
        raise AssertionError("Shallow health checks must not probe upstream services")

    application = create_app(
        settings,
        auth_dependency=lambda: None,
        market_data_probe=unexpected_probe,
    )
    client = TestClient(application)

    health = client.get("/api/v1/health")
    result = client.post("/compute/ema", json={"values": [1, 2, 3], "period": 2})

    assert health.status_code == 200
    assert health.json()["port"] == 8010
    assert result.status_code == 200
    assert result.json() == {"ema": [1.0, 1.666667, 2.555556]}


def test_deep_health_reports_provider_availability() -> None:
    settings = EngineSettings("quant-ai", "http://portal.test", 8003)
    application = create_app(
        settings,
        auth_dependency=lambda: None,
        market_data_probe=lambda: ("STALE", []),
    )
    client = TestClient(application)
    health = client.get("/health", params={"deep": "true"})

    assert health.status_code == 200
    assert health.json()["status"] == "degraded"
    assert health.json()["checks"]["market_data"] == "stale"


def test_compute_routes_adapt_http_payloads_to_domain_inputs() -> None:
    settings = EngineSettings("quant-ai", "http://portal.test", 8003)
    client = TestClient(create_app(settings, auth_dependency=lambda: None))
    bars = [
        {
            "ts": f"t{index}",
            "open": 10,
            "high": 11 + index,
            "low": 8,
            "close": 9 + index,
            "volume": 100,
        }
        for index in range(5)
    ]

    structure = client.post(
        "/compute/structure",
        json={"bars": bars, "pivot_width": 1},
    )
    backtest = client.post(
        "/compute/backtest",
        json={
            "bars": bars[:2],
            "signals": [{"signal_index": 0, "side": "LONG", "stop_loss": 8, "target": 12}],
        },
    )

    assert structure.status_code == 200
    assert backtest.status_code == 200
