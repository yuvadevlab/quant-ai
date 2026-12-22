# Market Data Research (`NSE-NIFTY` Options Chain)

## Target Investigated

`https://in.tradingview.com/symbols/NSE-NIFTY/options-chain/`

## Findings

1. **Static HTML:** Does not deliver usable live options-chain tables; the interactive table is populated client-side via private streaming protocols.
2. **Official Public API:** TradingView does **not** provide a public REST API for market data or options chains.
3. **Terms of Service & Controls:** TradingView prohibits automated scraping, crawling, and querying undocumented internal endpoints. QuantAI does not bypass authentication, CAPTCHAs, anti-bot checks, or browser security controls.
4. **Authorized Access Methods:**
   - Paid exchange-authorized NSE/BSE data vendors (**TrueData**, **Global Datafeeds**) providing WebSocket ticks, depth, volume, and OI.
   - TradingView **Advanced Charts / Datafeed API** paired with your own licensed backend datafeed.

## Options Chain Field Matrix

| Field                          | Available at ₹0 Without Broker API? | Source / Status                                      |
| :----------------------------- | :---------------------------------- | :--------------------------------------------------- |
| Spot Price                     | Yes (~15-min delayed)               | `yahoo-delayed` (`DELAYED`)                          |
| INDIA VIX                      | Yes (~15-min delayed)               | `yahoo-delayed` (`DELAYED`)                          |
| Strike / CE / PE               | Generated from index step rules     | Deterministic (`ESTIMATED`)                          |
| Option LTP                     | No (theoretical Black-76 only)      | Calculated (`ESTIMATED`) or manual override (`LIVE`) |
| Bid / Ask                      | No                                  | Blank (`—`) until licensed feed connected            |
| Volume                         | No                                  | Blank (`—`) until licensed feed connected            |
| Open Interest (OI) & OI Change | No                                  | Blank (`—`) until licensed feed connected            |
| PCR & Max Pain                 | Requires real OI                    | Blank (`—`) until licensed feed connected            |
| IV                             | Uses INDIA VIX proxy                | Calculated (`ESTIMATED`) or solved from exact LTP    |
| Delta, Gamma, Theta, Vega      | Yes                                 | Calculated via Black-76 (`ESTIMATED`)                |

## Cost Summary (Initial Budget: ₹0)

- Connected stack cost: **₹0/month**.
- True real-time tick-by-tick NSE spot + option chain requires a **paid authorized vendor subscription** (no free keyless live API exists).
