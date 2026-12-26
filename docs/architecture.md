# QuantAI System Architecture

QuantAI is a personal Indian-market research workstation. It combines delayed public market context, deterministic quantitative calculations, a prediction lifecycle ledger, public-source news, and an AI explanation interface. It does not connect brokerage accounts, execute orders, hold client assets, or provide personalized investment advice.

## Runtime topology

| Surface                                               |                   Local port | Responsibility                                                                                           |
| ----------------------------------------------------- | ---------------------------: | -------------------------------------------------------------------------------------------------------- |
| Next.js web app (`apps/web`)                          |                       `3003` | Public pages and research workstation UI                                                                 |
| NestJS API (`apps/api`)                               |                       `4003` | Market/data orchestration, persistence, and browser-facing endpoints                                     |
| Python FastAPI quant engine (`services/quant-engine`) |                       `8003` | Deterministic indicators, scanner, options math, and backtesting                                         |
| DevLab Portal                                         |       Web `3000`, API `4000` | Shared identity and SSO authority                                                                        |
| DevLab AI Studio Gateway                              |                       `8002` | Sole AI inference route for the Research Assistant                                                       |
| PostgreSQL                                            | configured by `DATABASE_URL` | Predictions and market snapshots, user/preferences, assistant threads/messages, and strategy definitions |

```mermaid
flowchart LR
  Browser[Browser]
  Web[QuantAI Web<br/>Next.js :3003]
  Portal[DevLab Portal<br/>SSO :3000 / :4000]
  API[QuantAI API<br/>NestJS :4003]
  DB[(PostgreSQL)]
  Engine[Quant Engine<br/>FastAPI :8003]
  Gateway[DevLab AI Studio Gateway<br/>:8002]
  Public[Public market and news sources]

  Browser --> Web
  Web -. SSO handoff .-> Portal
  Web -->|REST + SSE| API
  API --> DB
  API -->|deterministic compute| Engine
  API -->|configured AI requests| Gateway
  API -->|delayed quotes / approved feeds| Public
```

## Web application and navigation

The App Router maps the public marketing pages and workstation routes to feature components. `QuantAppShell` bypasses the workstation shell for `PublicRoute` paths; other routes render the shared sidebar, top bar, status notices, mobile navigation, and legal footer.

| Route group | Routes                                                                                                                                                                                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public      | `/`, `/features`, `/options-guide`, `/architecture`, `/about`                                                                                                                                                                                               |
| Workspace   | `/dashboard`, `/market-intelligence`, `/trading-calls`, `/options-intelligence`, `/news-intelligence`, `/stock-research`, `/assistant`, `/strategy-lab`, `/prediction-tracker`, `/prediction-tracker/:id`, `/performance-analytics`, `/settings`, `/config` |

The shared route, API, freshness, event, and storage identifiers live in `packages/shared-types/src/routes.ts` and `packages/shared-types/src/enums.ts`. User-visible copy is centralized under `apps/web/src/lib/ui-copy/`; shared visual primitives are exported by `@quant-ai/ui`, which wraps and re-exports DevLab UI and token packages.

## Browser-facing API surface

NestJS applies the `/api/v1` prefix. Health is also exposed at `/health`.

| Module                       | Endpoints used or exposed                                                                                                                                                                                                                                                                                               |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Health and realtime          | `GET /health`, `GET /api/v1/health`, `GET /api/v1/events/stream` (SSE)                                                                                                                                                                                                                                                  |
| Auth and profile             | `GET /api/v1/auth/sso-url`, `GET /api/v1/auth/me`, `GET/PATCH /api/v1/profile/preferences`                                                                                                                                                                                                                              |
| Market and freshness         | `GET /api/v1/market/overview`, `/status`, `/indices`, `/providers`, `/history`; `GET /api/v1/freshness/sources`                                                                                                                                                                                                         |
| Predictions and analytics    | `GET /api/v1/predictions`, `/predictions/:id`, `/performance/summary`; `POST /api/v1/predictions/scan`, `/predictions/refresh`; `PATCH /api/v1/predictions/:id/ltp`                                                                                                                                                     |
| News, sources, and watchlist | `GET /api/v1/news`; `GET/POST /api/v1/sources`, `PATCH /api/v1/sources/:id`, `POST /api/v1/sources/crawl`, `GET /api/v1/sources/jobs`, `/jobs/:id`; `GET/POST /api/v1/research`, `DELETE /api/v1/research/:id`                                                                                                          |
| Options and Strategy Lab     | `POST /api/v1/options/greeks`, `GET /api/v1/strategies`, `POST /api/v1/backtests`                                                                                                                                                                                                                                       |
| Assistant and configuration  | `GET /api/v1/assistant/status`, `/assistant/threads`, `/assistant/threads/:threadId`; `POST /api/v1/assistant/threads`, `/assistant/threads/:threadId/messages`, `/assistant/chat`; `DELETE /api/v1/assistant/threads/:threadId`; `GET /api/v1/config`, `/config/:namespace`; `POST /api/v1/config/:namespace/versions` |
| Read-only MCP                | `GET /api/v1/mcp/tools`, `POST /api/v1/mcp`                                                                                                                                                                                                                                                                             |

## Quant engine boundary

The API calls the internal engine using `QUANT_ENGINE_URL` (default `http://localhost:8003`). The engine uses Pydantic request validation and the DevLab app-access dependency on the protected compute routes.

The Python service is organized under `services/quant-engine/src/quant_engine/`: `api/` owns HTTP schemas and routers, `application/` coordinates use cases, `domain/` contains deterministic calculations and market concepts, and `infrastructure/` contains Yahoo Finance and fixture adapters. `app.py` composes these layers; `src/main.py` preserves the existing Uvicorn entrypoint.

| Engine route                                                                    | Purpose                                                    |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `GET /health`, `/api/v1/health`                                                 | Shallow health by default; `?deep=true` probes market data |
| `GET /market/delayed-indices`, `/market/latest-prices`, `/market/index-history` | Delayed benchmark and cached history                       |
| `POST /compute/scan`, `/compute/estimate-option-prices`                         | Setup scan and theoretical option repricing                |
| `POST /compute/ema`, `/compute/atr`, `/compute/structure`                       | Deterministic indicators and market structure              |
| `POST /compute/options/greeks`, `/compute/options/chain-summary`                | Black-76 Greeks, IV solving, and chain summaries           |
| `POST /compute/backtest`                                                        | Scenario backtesting from submitted bars and signals       |

## Data lifecycle and integrity boundaries

- Benchmark quotes flow through the API market-data engine and carry provider provenance and freshness. The connected benchmark adapter is delayed; a failed source can yield a stale cached snapshot or explicit unavailable values.
- News is fetched only from configured public sources. The source pipeline applies URL safety checks, robots.txt checks, redirect blocking, size limits, parsing, and deduplication before indexing items in the API process's in-memory repository. Source definitions, health, indexed news, and crawl jobs are not durable across API restarts in the current implementation.
- A scanner run asks the quant engine for setups, then records the source snapshot, strategy/config references, prediction, and initial lifecycle event in PostgreSQL. Subsequent price/lifecycle changes are recorded as events; a manual exact-LTP update is distinct from an estimated refresh.
- Options-chain values in the UI are modeled estimates derived from available spot/volatility inputs. They are not exchange option prints. Unsupported OI, volume, and bid/ask fields remain unavailable.
- Strategy Lab accepts bars/signals in the request and delegates computation to the quant engine. Its sample payload is illustrative input, not historical market data.
- Assistant inference is routed only through DevLab AI Studio Gateway. QuantAI does not manage provider credentials or a local model/provider registry. Conversation records are stored separately in PostgreSQL.
- `POST /api/v1/config/:namespace/versions` currently returns a validated draft response; the service does not persist that draft. The configuration page displays shared baseline values and source health.

## Identity and authorization notes

The web provider integrates `@yuva-devlab/auth-client`, reads the Portal token from the established storage/cookie keys, exposes a Portal login/logout redirect, and sends bearer tokens on user-scoped operations. The API's `AuthService` currently decodes bearer claims to resolve a local user for profile, watchlist, and assistant operations. The shell adapter itself does not redirect every workspace route when the token is absent. This describes current code behavior; it is not a security assurance or a substitute for validating the shared SSO contract.

## Freshness and realtime

`DataFreshness` distinguishes `LIVE`, `DELAYED`, `EOD`, `HISTORICAL`, `STALE`, `ESTIMATED`, and `UNAVAILABLE`. These states are not interchangeable: delayed public quotes and theoretical model values must not be presented as live exchange prints. When a source is unavailable, the UI should explain the source/state and avoid substituting invented market values.

The API exposes an in-process RxJS event bus over SSE. `crawl.started`, `crawl.progress`, and `crawl.completed` update source-job UI; `predictions.updated` causes prediction, overview, and trading-call views to reload. Events are notifications; PostgreSQL remains the persisted source for ledger and conversation records.

## Related documentation

- [Dual-lens route and feature catalog](features/README.md)
- [Market-data architecture](architecture/MARKET_DATA_ARCHITECTURE.md)
- [Market-data freshness contract](architecture/MARKET_DATA_FRESHNESS.md)
- [Market-data research](architecture/MARKET_DATA_RESEARCH.md)
- [TradingView integration](architecture/TRADINGVIEW_INTEGRATION.md)
