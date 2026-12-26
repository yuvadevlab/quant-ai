# Market Data Architecture

## Hybrid Market-Data Engine (`apps/api/src/modules/market-data/`)

QuantAI routes benchmark index snapshots through a provider-independent engine with explicit provenance:

- **`MarketDataEngine` (`market-data.engine.ts`):**
  - Priority-ordered provider registry (`RegisteredProvider`).
  - In-memory **TTL cache** (`15_000 ms` default) to prevent upstream throttling.
  - **Retry with linear backoff** (`withRetries`) on transient network failures.
  - **Per-provider Circuit Breaker** (`ProviderCircuitBreaker`: `CLOSED` → `OPEN` → `HALF_OPEN`, threshold `3`, cooldown `30_000 ms`).
  - **Automatic Failover:** tries providers in priority order; falls back to cached `STALE` snapshots if available, or explicit `UNAVAILABLE` rows (zero fabricated prices).
  - **Health Monitoring:** exposed via `GET /api/v1/market/providers` returning circuit state, consecutive failures, latency (ms), last success/error timestamps, and freshness tier.

## Python Compute & Fixture Boundary (`services/quant-engine/`)

- `src/quant_engine/api/`: FastAPI routers and request/response schemas.
- `src/quant_engine/application/`: scanner and market-data use cases.
- `src/quant_engine/domain/`: deterministic indicators, Black-76 pricing/Greeks, option-chain summaries, market structure, and backtesting.
- `src/quant_engine/infrastructure/market_data/`: delayed Yahoo Finance quotes and history (`^NSEI`, `^NSEBANK`, `^BSESN`, `^INDIAVIX`).
- `src/quant_engine/infrastructure/fixtures/`: pluggable `OptionChainSource` protocol + `JsonFixtureOptionChainLoader` for local educational fixtures (`SAMPLE_FIXTURE`, `is_live_market_data: false`).

## Current Connected Providers

| Provider ID              |  Priority  | Freshness                      | Cost | Notes                                                                |
| :----------------------- | :--------: | :----------------------------- | :--: | :------------------------------------------------------------------- |
| `yahoo-delayed`          |     1      | `DELAYED`                      |  ₹0  | Active benchmark & OHLC source (~15-min delayed).                    |
| `sample-fixture`         | Local only | `ESTIMATED` / `SAMPLE_FIXTURE` |  ₹0  | Educational JSON fixture loader (`services/quant-engine/fixtures/`). |
| Licensed vendor (future) |     0      | `LIVE`                         | Paid | Drop-in adapter slot (e.g., TrueData / Global Datafeeds).            |
