"""Health endpoints for the QuantAI compute engine."""

from collections.abc import Callable
from typing import Any

from fastapi import APIRouter, Query

from quant_engine.api.schemas import HealthResponse
from quant_engine.settings import EngineSettings


def create_health_router(
    settings: EngineSettings,
    market_data_probe: Callable[[], tuple[str, list[dict[str, Any]]]],
) -> APIRouter:
    router = APIRouter()

    @router.get("/api/v1/health", response_model=HealthResponse)
    @router.get("/health", response_model=HealthResponse)
    def health(deep: bool = Query(default=False)) -> HealthResponse:
        checks = {"numpy": "ok" if deep else "skipped"}
        status = "ok"
        if deep:
            freshness, _ = market_data_probe()
            checks["market_data"] = "ok" if freshness == "DELAYED" else freshness.lower()
            if freshness != "DELAYED":
                status = "degraded"
        return HealthResponse(
            status=status,
            service=f"{settings.app_id}-engine",
            port=settings.port,
            checks=checks,
        )

    return router
