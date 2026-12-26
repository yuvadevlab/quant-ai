# QuantAI — Indian Index Options & Quantitative Research Workstation

## About

QuantAI is a personal quantitative research workstation for Indian index derivatives (`NIFTY`, `BANKNIFTY`, `FINNIFTY`, `SENSEX`). It provides theoretical Black-76 option pricing, Greeks, market-data research, and prediction tracking. It does not connect to broker accounts or execute trades.

---

## Local Ports & Architecture

| Surface                                    | Port    | Stack                                                                     |
| ------------------------------------------ | ------- | ------------------------------------------------------------------------- |
| **Web Workstation (`apps/web`)**           | `:3003` | Next.js 15, `@quant-ai/ui`, `@yuva-devlab/ui@6.0.0`, `lightweight-charts` |
| **QuantAI API (`apps/api`)**               | `:4003` | NestJS 11, Prisma 6, PostgreSQL, SSE realtime events                      |
| **Quant Engine (`services/quant-engine`)** | `:8003` | Python FastAPI, Black-76 pricing & Greeks                                 |

- **Authentication:** `devlab-portal` RS256 JWKS SSO (`:3000` / `:4000`)
- **AI Research Assistant:** Routed through `devlab-ai-studio` Gateway (`:8002`, app slug `quant-ai`) with PostgreSQL conversation persistence (`ai_research_threads`, `ai_research_messages`)

---

## Documentation & Governance

- [Dual-lens feature and application-flow catalog](docs/features/README.md)
- [System architecture](docs/architecture.md)
- [`docs/architecture/TRADINGVIEW_INTEGRATION.md`](docs/architecture/TRADINGVIEW_INTEGRATION.md)
- [`docs/architecture/MARKET_DATA_ARCHITECTURE.md`](docs/architecture/MARKET_DATA_ARCHITECTURE.md)
- [`docs/architecture/MARKET_DATA_RESEARCH.md`](docs/architecture/MARKET_DATA_RESEARCH.md)
- [`docs/architecture/MARKET_DATA_FRESHNESS.md`](docs/architecture/MARKET_DATA_FRESHNESS.md)
- [Contributing](CONTRIBUTING.md) · [Security policy](SECURITY.md) · [MIT License](LICENSE)
- [Repository engineering rules](AGENTS.md)

---

## Local Quickstart

### Prerequisites

- Node.js `>=24.16.0`, `pnpm@12.5.1`, Python 3.12+, `uv`
- [Infisical CLI](https://infisical.com/docs/cli/overview) (`brew install infisical/get-cli/infisical && infisical login`) — repo is pre-linked via `.infisical.json`
- PostgreSQL database (`quant-ai`)

```bash
# 1. Install dependencies (auto-generates Prisma client via postinstall)
pnpm install

# Prepare the Python engine environment (once per checkout)
uv sync --project services/quant-engine --extra dev

# 2. Authenticate with Infisical (one-time per machine)
infisical login

# 3. Start services with live dev secrets from Infisical
pnpm dev:api:infisical     # QuantAI API (:4003)
pnpm dev:web:infisical     # QuantAI Web (:3003)
pnpm dev:engine:infisical  # Python Quant Engine (:8003)

# Or run using local .env files copied from .env.example:
pnpm dev

# 4. Run quality checks
pnpm lint
pnpm --filter @quant-ai/web typecheck
pnpm --filter @quant-ai/api build
uv run --project services/quant-engine pytest -c services/quant-engine/pyproject.toml services/quant-engine/tests
```
