# Options Intelligence & Strategy Lab

Covers `/options-intelligence` and `/strategy-lab`.

## User perspective

### Options Intelligence

1. The user selects NIFTY, BANKNIFTY, or SENSEX and a supported expiry horizon.
2. The chain shows modeled call/put estimates and Greeks around the derived ATM strike.
3. The page marks the chain `ESTIMATED`; OI, volume, PCR, max pain, and bid/ask stay unavailable without an authorized exchange feed.
4. The user enters forward, strike, expiry, risk-free rate, side, and either volatility or a market price in the Black-76 calculator.
5. The result panel shows the theoretical price, IV, Delta, Gamma, Theta, and Vega, or a validation/upstream error.

The chain is not a live exchange option chain. The calculator's market-price field is an input for IV solving; it is not fetched from an exchange.

### Strategy Lab

1. The user reviews the strategy catalog and validation status.
2. The user selects Intraday (MIS) or Delivery (CNC), sets notional, and submits OHLC bars and signals.
3. The result panel displays the cost schedule, simulated trades, and risk/performance metrics.
4. Invalid JSON, invalid bars/signals, or an unavailable engine produces an error instead of a fabricated result.

The runner's starter payload is illustrative synthetic input. It is not historical data and must not be described as observed market performance.

## Technical perspective

### Options

- **UI:** `OptionsPage`, `EstimatedOptionChain`, `OptionsGreeksCalculator`.
- **Client chain:** The estimated chain is built in the web client from available delayed index spot and volatility context; displayed model values use the `ESTIMATED` freshness label. Unlicensed fields remain blank/unavailable.
- **Calculator API:** `POST /api/v1/options/greeks` maps days-to-expiry to years, then `OptionsRepository` calls quant engine `POST /compute/options/greeks`.
- **Engine math:** Black-76 pricing/Greeks are computed from forward, strike, time, rate, volatility, and side. If volatility is omitted, a supplied market price is used by the IV solver; missing both is a `400`, and an unsolved IV is a `422`.
- **External chart:** The page provides an external TradingView options-chain link; it does not imply a QuantAI licensed exchange feed.

### Strategy Lab

- **UI:** `StrategyLabPage`, `StrategyCatalog`, `StrategyLabRunner`, and `StrategyLabResults`.
- **Catalog:** `GET /api/v1/strategies` reads database strategy definitions and their latest validation status.
- **Backtest:** `POST /api/v1/backtests` validates the request and delegates to quant engine `POST /compute/backtest`; the engine receives OHLC bars, indexed signals, execution mode, and INR notional.
- **Compute boundary:** The current repository delegates scenario computation to the engine; the runner request is not a broker order and does not establish a live strategy.
- **Failure mapping:** API returns a bad-gateway error if the quant engine cannot be reached or rejects the request.

## UI states and limitations

- No delayed spot: chain rows are withheld and the page explains that benchmark quotes are required.
- No licensed exchange feed: exchange-only fields stay unavailable; modeled values keep their estimate label.
- Invalid calculator inputs are rejected client-side; engine/HTTP errors clear stale result state and show an error.
- Strategy catalog and backtest results have loading/empty/error states.
- Backtest output reflects only the bars/signals submitted. Do not infer realistic performance unless the input provenance and execution assumptions are independently established.

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant Web as QuantAI Web
  participant API as QuantAI API
  participant Engine as Quant Engine (:8003)

  User->>Web: Submit option assumptions
  Web->>API: POST /api/v1/options/greeks
  API->>API: Validate request and convert days to years
  API->>Engine: POST /compute/options/greeks
  Engine-->>API: Black-76 price, IV, Greeks or validation error
  API-->>Web: Model output or explicit API error
  User->>Web: Submit backtest bars and signals
  Web->>API: POST /api/v1/backtests
  API->>Engine: POST /compute/backtest
  Engine-->>API: Request-scoped simulated results
  API-->>Web: Metrics and trades for submitted inputs
```

## E2E acceptance paths

### Options math

1. Open `/options-intelligence`; verify the estimate label and unavailable exchange fields.
2. Switch index and expiry; verify the displayed underlying/ATM context changes only when source inputs are available.
3. Submit valid calculator inputs with volatility; verify all six outputs render as theoretical results.
4. Clear volatility, enter an observed market-price input, and verify the IV-solver path.
5. Submit invalid/missing inputs or disconnect the engine; verify a visible validation/upstream error and no stale success result.

### Backtesting

1. Open `/strategy-lab`; verify catalog names/status and the input form.
2. Run the example payload and verify results are labeled as a simulation of submitted sample bars.
3. Change execution mode/notional and submit a known test payload; verify the request shape and returned cost/metric/trade output.
4. Submit malformed JSON and an invalid engine request; verify actionable errors with no made-up metrics.
