# QuantAI Implementation Status

## Completed in Current Cycle

- **Hybrid Market-Data Engine (`apps/api/src/modules/market-data/`):**
  - Added `ProviderCircuitBreaker` (`CLOSED` / `OPEN` / `HALF_OPEN`), `TtlCache`, and `withRetries` in `circuit-breaker.util.ts`.
  - Added `MarketDataEngine` with priority-ordered providers, health tracking, automatic failover, and stale-cache fallback.
  - Added `GET /api/v1/market/providers` for live provider health inspection.
  - Added `DataFreshness.EOD` and `CircuitState` enums in `@quant-ai/shared-types`.
- **Charts & TradingView Integration (`apps/web/`):**
  - Added reusable official `TradingViewWidget.tsx` (theme-synced Advanced Chart container).
  - Upgraded `IndexChartCard.tsx` with `Line` (SVG), `Candles` (`lightweight-charts` with `oklch` → hex/rgb canvas resolver), and `TradingView ↗` external link.
  - Added dual charts on `/predictions/[id]`: `PredictionContractChart.tsx` (`lightweight-charts` step series with Entry/SL/T1 lines from real `prediction_events`) + locked `IndexChartCard`.
- **Options Lab (`apps/web/src/features/options/` & `services/quant-engine/`):**
  - Added full `Calls (CE) | Strike | Puts (PE)` table displaying `Gamma, Vega, Theta, Delta, IV, OI, Vol, Bid/Ask, Est. Price` alongside Spot, INDIA VIX, ATM, PCR, Max Pain, Expiry selector, Source label, and `TradingView Options Chain ↗` link.
  - Kept unlicensed exchange fields (`Bid/Ask`, `Vol`, `OI`, `PCR`, `Max Pain`) honestly blank (`—`).
  - Added modular Python fixture extractor `option_chain_fixture.py`, `sample_nifty_options_chain.json` (`SAMPLE_FIXTURE`, `is_live_market_data: false`), and pytest tests.
- **Data Freshness & Policy Compliance:**
  - Removed legacy broker API variables from local `.env` and genericized guide copy.
  - Replaced `prisma/seed.ts` with manual idempotent SQL (`packages/database/prisma/sql/init-reference-data.sql`).
  - Enforced `max-lines: 250`, Prettier, Husky `pre-commit`/`commit-msg`, and zero hardcoded UI strings/raw unions.

## What Is Delayed, Calculated, or Unavailable

- **Delayed (`DELAYED`):** `NIFTY`, `BANKNIFTY`, `SENSEX`, `INDIAVIX` spot and OHLC history (~15 min via `yahoo-delayed`).
- **Calculated (`ESTIMATED`):** Black-76 option prices, IV proxy, Delta, Gamma, Theta, Vega.
- **Unavailable (`—`):** Live Bid/Ask, Volume, OI, OI Change, PCR, Max Pain (requires paid licensed NSE/BSE vendor such as TrueData or Global Datafeeds).

## Remaining Limitations

- TradingView blocks `NSE:NIFTY` and `NSE:BANKNIFTY` in free third-party embed widgets due to NSE licensing.
- True zero-delay real-time NSE options data is not available for ₹0 without an authorized feed.

## Architecture Docs

- `docs/architecture/TRADINGVIEW_INTEGRATION.md`
- `docs/architecture/MARKET_DATA_ARCHITECTURE.md`
- `docs/architecture/MARKET_DATA_RESEARCH.md`
- `docs/architecture/MARKET_DATA_FRESHNESS.md`
