"""Runtime settings for the QuantAI compute engine."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path


def _resolve_app_id() -> str:
    env_app_id = os.getenv("QUANT_APP_ID", "").strip()
    if env_app_id:
        return env_app_id
    for parent in [Path.cwd(), *Path(__file__).resolve().parents]:
        candidate = parent / "package.json"
        if candidate.is_file():
            package = json.loads(candidate.read_text(encoding="utf-8"))
            app_id = package.get("name")
            if isinstance(app_id, str) and app_id.strip():
                return app_id
    return "quant-ai"


@dataclass(frozen=True)
class EngineSettings:
    app_id: str
    portal_api_url: str
    port: int

    @classmethod
    def from_environment(cls) -> EngineSettings:
        app_id = _resolve_app_id()

        port = int(os.getenv("QUANT_ENGINE_PORT", "8003"))
        if not 1 <= port <= 65535:
            raise ValueError("QUANT_ENGINE_PORT must be between 1 and 65535")

        return cls(
            app_id=app_id,
            portal_api_url=os.getenv("DEVLAB_PORTAL_API_URL", "http://localhost:4001"),
            port=port,
        )
