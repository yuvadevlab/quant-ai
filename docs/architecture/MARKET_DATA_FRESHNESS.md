# Market Data Freshness Contract

Every quote, bar, prediction, and option-chain response in QuantAI carries an explicit `DataFreshness` status (`packages/shared-types/src/enums.ts`). Delayed, estimated, or stale values are **never** labeled `LIVE`.

## Supported Freshness Statuses

| Status        | Meaning                                                                                                                    | Example in QuantAI                                                                               |
| :------------ | :------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `LIVE`        | Value marked live by its source. A manually entered exact LTP is user-supplied and is not independently exchange-verified. | Manual exact-LTP update via `PATCH /api/v1/predictions/:id/ltp` (`MANUAL_EXACT_LTP` provenance). |
| `DELAYED`     | Public quote delayed by exchange/redistributor rules (~15 min).                                                            | Yahoo Finance benchmark indices (`NIFTY`, `BANKNIFTY`, `SENSEX`, `INDIAVIX`).                    |
| `EOD`         | End-of-day official or final session close data.                                                                           | Completed session close summaries.                                                               |
| `HISTORICAL`  | Archived bars used for charts and backtesting.                                                                             | Range charts (`5D`–`ALL`) and Strategy Lab OHLC inputs.                                          |
| `STALE`       | Last cached response served when upstream fails or breaker is `OPEN`.                                                      | `MarketDataEngine` stale-cache failover.                                                         |
| `ESTIMATED`   | Deterministically modeled value (not an exchange print).                                                                   | Black-76 option prices & Greeks in Predictions and Options Lab.                                  |
| `UNAVAILABLE` | No valid source available; blanks (`—`) rendered instead of fake numbers.                                                  | Bid/Ask, Volume, OI, PCR, and Max Pain without a licensed feed.                                  |

## Freshness Rules

1. **AI Advisor & Analytics:** Respect `freshness` provenance and never fabricate missing exchange prints.
2. **Prediction Auto-Refresh:** Only updates eligible `ESTIMATED` rows; manual LTP updates retain `MANUAL_EXACT_LTP` provenance and are not overwritten by Black-76 refreshes. A manual value is not an exchange-verified feed.
3. **Default Thresholds (`DEFAULT_FRESHNESS_CONFIG`):** `liveMaxAgeMs: 15_000`, `delayedMaxAgeMs: 900_000`, `staleMaxAgeMs: 86_400_000`.
