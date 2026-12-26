"""Compatibility entry point for existing Uvicorn commands."""

from quant_engine.app import APP_ID, app, create_app

__all__ = ["APP_ID", "app", "create_app"]
