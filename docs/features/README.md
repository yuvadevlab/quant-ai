# QuantAI — Dual-Lens Features & Application Flows

This catalog follows the FinAI and DevLab Portal documentation pattern: each module explains the **user journey and visible UI states**, then traces the **route, component, API, service, persistence, and external dependency**. Each module also includes browser-level acceptance steps for an end-to-end review.

> **Related:** [Root README](../../README.md) · [System architecture](../architecture.md) · [Market data](../architecture/MARKET_DATA_ARCHITECTURE.md) · [Freshness contract](../architecture/MARKET_DATA_FRESHNESS.md)

## Feature specifications

| Module                                   | Coverage                                                                                        | Specification                                                      |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Identity, shell, and public pages        | Portal SSO integration, shared shell, `/settings`, and all public routes                        | [auth-shell-and-public-pages.md](./auth-shell-and-public-pages.md) |
| Market intelligence, news, and watchlist | `/dashboard`, `/market-intelligence`, `/trading-calls`, `/news-intelligence`, `/stock-research` | [market-news-and-research.md](./market-news-and-research.md)       |
| Predictions and performance              | `/prediction-tracker`, `/prediction-tracker/:id`, `/performance-analytics`                      | [predictions-and-performance.md](./predictions-and-performance.md) |
| Options and strategy evaluation          | `/options-intelligence`, `/strategy-lab`                                                        | [options-and-strategy-lab.md](./options-and-strategy-lab.md)       |
| AI assistant and operations              | `/assistant`, `/config`, MCP read-only tools                                                    | [assistant-and-operations.md](./assistant-and-operations.md)       |

## Complete route matrix

| Route                     | Surface   | Main component           | Primary data boundary                                  | Specification                                         |
| ------------------------- | --------- | ------------------------ | ------------------------------------------------------ | ----------------------------------------------------- |
| `/`                       | Public    | `LandingPage`            | Static copy and SEO metadata                           | [Public pages](./auth-shell-and-public-pages.md)      |
| `/features`               | Public    | `FeaturesPage`           | Static feature catalog                                 | [Public pages](./auth-shell-and-public-pages.md)      |
| `/options-guide`          | Public    | `OptionsGuidePage`       | Static educational content                             | [Public pages](./auth-shell-and-public-pages.md)      |
| `/architecture`           | Public    | `ArchitecturePage`       | Static architecture summary                            | [Public pages](./auth-shell-and-public-pages.md)      |
| `/about`                  | Public    | `AboutPage`              | Static product and legal context                       | [Public pages](./auth-shell-and-public-pages.md)      |
| `/dashboard`              | Workspace | `OverviewPage`           | Market status, index history, predictions, performance | [Market/research](./market-news-and-research.md)      |
| `/market-intelligence`    | Workspace | `MarketIntelligencePage` | Market status and index history                        | [Market/research](./market-news-and-research.md)      |
| `/trading-calls`          | Workspace | `TradingCallsPage`       | Published/triggered prediction records                 | [Market/research](./market-news-and-research.md)      |
| `/news-intelligence`      | Workspace | `NewsIntelligencePage`   | Crawled public-source items and SSE refresh            | [Market/research](./market-news-and-research.md)      |
| `/stock-research`         | Workspace | `StockResearchPage`      | User-scoped watchlist                                  | [Market/research](./market-news-and-research.md)      |
| `/prediction-tracker`     | Workspace | `PredictionsPage`        | Prediction ledger, scan, refresh, SSE updates          | [Predictions](./predictions-and-performance.md)       |
| `/prediction-tracker/:id` | Workspace | `PredictionDetailPage`   | Prediction record, event history, linked evidence      | [Predictions](./predictions-and-performance.md)       |
| `/performance-analytics`  | Workspace | `AnalyticsPage`          | Opportunity and simulated-trade rollups                | [Predictions](./predictions-and-performance.md)       |
| `/options-intelligence`   | Workspace | `OptionsPage`            | Delayed spot/VIX inputs and quant-engine math          | [Options/strategy](./options-and-strategy-lab.md)     |
| `/strategy-lab`           | Workspace | `StrategyLabPage`        | Strategy catalog and submitted backtest payload        | [Options/strategy](./options-and-strategy-lab.md)     |
| `/assistant`              | Workspace | `AssistantChatPage`      | AI Studio Gateway and persisted research threads       | [Assistant/operations](./assistant-and-operations.md) |
| `/config`                 | Workspace | `ConfigConsolePage`      | Shared baselines, crawlable sources, crawl jobs        | [Assistant/operations](./assistant-and-operations.md) |
| `/settings`               | Workspace | `ProfilePage`            | Portal identity, local theme, user preferences         | [Identity/shell](./auth-shell-and-public-pages.md)    |

QuantAI does not currently define separate `/login`, `/register`, or password-reset pages. The Portal login redirect is an integration exposed by `AuthProvider`; see the identity specification for the current behavior and limits.

## UI-to-API end-to-end coverage

| User goal                    | UI path                                                     | API/service path                                                                    | Expected UI result                                                             |
| ---------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Review market context        | Dashboard or Market Intelligence → choose chart range       | `GET /market/overview`, `/market/indices`, `/market/history`                        | Quotes and chart bars display their freshness; unavailable source is explained |
| Find and inspect a setup     | Prediction Tracker → Scan → open a row                      | `POST /predictions/scan` → quant engine `/compute/scan` → PostgreSQL → SSE          | Scan summary, persisted prediction details, and lifecycle state                |
| Refresh an existing setup    | Prediction Tracker → Refresh Prices                         | `POST /predictions/refresh` → quant engine estimate route → ledger events           | Estimated values update without overwriting a manual exact-LTP value           |
| Review public news           | News Intelligence → choose a category → Refresh             | `GET /news`; crawl completion is sent on `/events/stream`                           | Filtered source-attributed in-memory stories or a clear empty/error state      |
| Run a crawl                  | Config → Run Crawl Job                                      | `POST /sources/crawl` → async crawler → in-memory repository + crawl SSE events     | Job status, progress, counts, and process-local source health                  |
| Calculate option risk        | Options Intelligence → enter assumptions → Calculate Greeks | `POST /options/greeks` → quant engine `/compute/options/greeks`                     | Theoretical price/Greeks or a validation/upstream error                        |
| Evaluate a strategy scenario | Strategy Lab → select mode → submit bars/signals            | `GET /strategies`; `POST /backtests` → quant engine `/compute/backtest`             | Request-scoped backtest metrics and simulated trades                           |
| Ask a research question      | Assistant → submit prompt → inspect answer/thread           | `POST /assistant/chat` → DevLab AI Studio Gateway; thread endpoints persist history | Gateway status, response/error, and persisted conversation when signed in      |

## E2E documentation and automation status

The linked specifications define reproducible UI acceptance paths and expected service outcomes. They are documentation, not a claim that automated browser tests currently exist: the repository has no Playwright configuration or `test:e2e` script. The root package provides lint, typecheck, build, and unit-test scripts; a crawl utility test exists, and the quant-engine package has pytest configured.

## Invariants every flow must preserve

- Label market data with its actual `DataFreshness`; never render fabricated quotes, Greeks, or historical/backtest results.
- Keep published predictions immutable; append lifecycle/price events instead of rewriting their original thesis.
- Keep the product research-only: no broker linking, order execution, deposits, withdrawals, or custody.
- Route AI inference through DevLab AI Studio Gateway; do not add local provider/model credential management.
- Use shared UI primitives and centralized copy for user-facing messages; preserve the non-SEBI legal disclaimer.
