# TradingView Integration

## Scope & Architecture

QuantAI integrates TradingView at three layers while honoring exchange licensing and browser security boundaries:

1. **Native TradingView `lightweight-charts` Canvas (`LightweightCandleChart.tsx`, `PredictionContractChart.tsx`):**
   - Primary embedded charting layer inside QuantAI.
   - Works for **NIFTY 50, BANKNIFTY, SENSEX, and INDIA VIX** using real backend OHLC bars (`/api/v1/market/history`).
   - Supports Light/Dark theme synchronization via `resolveCanvasColor()` (converts `@yuva-devlab/tokens` `oklch(...)` variables into canvas-safe `#rrggbb`/`rgba(...)`).
   - Zero iframe licensing blocks, zero ads, zero synthetic ticks.
2. **Reusable Official TradingView Widget (`apps/web/src/features/shared/TradingViewWidget.tsx`):**
   - Uses TradingView's official `embed-widget-advanced-chart.js` script container.
   - Supports responsive autosize, Light/Dark theme sync, configurable `symbol`, `interval`, and `height`.
   - _Limitation:_ TradingView restricts `NSE:NIFTY`, `NSE:BANKNIFTY`, and `NSE:FINNIFTY` inside free third-party embed widgets (`"This symbol isn't available here"`) due to NSE licensing.
3. **One-Click External Links (`TRADINGVIEW_EXTERNAL_CHART`):**
   - **Live Analysis & Prediction Detail:** `TradingView ↗` button opens `https://www.tradingview.com/chart/?symbol=<EXCHANGE:SYMBOL>` directly in a new tab.
   - **Options Lab:** `TradingView Options Chain ↗` button opens `https://in.tradingview.com/symbols/<SLUG>/options-chain/`.

## Iframe & Same-Origin Findings

- TradingView embeds are cross-origin (`s.tradingview.com` / `s3.tradingview.com`). Browser same-origin policy prevents reading DOM contents, ticks, or option rows from an iframe.
- Full web pages (`tradingview.com/chart/`) set `X-Frame-Options` to prohibit framing.
- Chart-rendered pixels inside an iframe are **not** independently accessible market data; QuantAI fetches all numerical data through its own backend `MarketDataEngine`.
