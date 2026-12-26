"""FastAPI application factory and dependency composition."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from devlab_auth import DevLabAuth, require_app_access, set_devlab_auth
from fastapi import FastAPI

from quant_engine.api.routers.compute import create_compute_router
from quant_engine.api.routers.health import create_health_router
from quant_engine.api.routers.market import router as market_router
from quant_engine.application.market_data import fetch_delayed_indices
from quant_engine.settings import EngineSettings


def create_app(
    settings: EngineSettings | None = None,
    *,
    auth_dependency: Callable[..., Any] | None = None,
    market_data_probe: Callable[[], tuple[str, list[dict[str, Any]]]] | None = None,
) -> FastAPI:
    resolved_settings = settings or EngineSettings.from_environment()
    resolved_auth_dependency = auth_dependency
    if resolved_auth_dependency is None:
        set_devlab_auth(
            DevLabAuth(
                portal_url=resolved_settings.portal_api_url,
                required_app_id=resolved_settings.app_id,
            )
        )
        resolved_auth_dependency = require_app_access(resolved_settings.app_id)
    resolved_market_data_probe = (
        fetch_delayed_indices if market_data_probe is None else market_data_probe
    )

    application = FastAPI(title="QuantAI Compute Engine", version="2.0.0")
    application.state.settings = resolved_settings
    application.include_router(
        create_health_router(
            resolved_settings,
            resolved_market_data_probe,
        )
    )
    application.include_router(market_router)
    application.include_router(create_compute_router(resolved_auth_dependency))
    return application


_DEFAULT_SETTINGS = EngineSettings.from_environment()
APP_ID = _DEFAULT_SETTINGS.app_id
app = create_app(_DEFAULT_SETTINGS)
