"""Runtime settings for the QuantAI compute engine."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class EngineSettings:
    app_id: str
    portal_api_url: str
    port: int

    @classmethod
    def from_environment(cls) -> EngineSettings:
        package_path = Path(__file__).resolve().parents[4] / "package.json"
        package = json.loads(package_path.read_text(encoding="utf-8"))
        app_id = package.get("name")
        if not isinstance(app_id, str) or not app_id.strip():
            raise ValueError(f"Application name is missing from {package_path}")

        port = int(os.getenv("QUANT_ENGINE_PORT", "8003"))
        if not 1 <= port <= 65535:
            raise ValueError("QUANT_ENGINE_PORT must be between 1 and 65535")

        return cls(
            app_id=app_id,
            portal_api_url=os.getenv("DEVLAB_PORTAL_API_URL", "http://localhost:4000"),
            port=port,
        )
