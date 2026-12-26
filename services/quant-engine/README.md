# QuantAI Compute Engine

The FastAPI service exposes deterministic quantitative calculations and delayed market-data endpoints.

## Layers

- `src/quant_engine/api/`: HTTP routers and Pydantic schemas.
- `src/quant_engine/application/`: request-level use cases.
- `src/quant_engine/domain/`: calculation rules and market concepts.
- `src/quant_engine/infrastructure/`: external market-data and fixture adapters.
- `src/quant_engine/app.py`: settings, auth, and router composition.

## Local development

From this directory, install the locked dependencies and run checks:

```bash
uv sync --extra dev
uv run pytest
uv run ruff check src tests
uv run ruff format --check src tests
uv run mypy src/quant_engine
```
