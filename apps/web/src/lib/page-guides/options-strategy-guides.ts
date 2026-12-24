/**
 * @file apps/web/src/lib/page-guides/options-strategy-guides.ts
 * @description Plain-language and technical guides for options and backtesting.
 */

import type { PageGuideContent } from "./types";

export const OPTIONS_GUIDE: PageGuideContent = {
  title: "Options & Greeks Made Simple",
  description:
    "Learn the option terms and model assumptions behind the calculator and estimated chain; no value here is an exchange quote.",
  items: [
    {
      term: "How to Use This Calculator",
      tag: "Step by Step",
      explanation:
        "Choose Call or Put, then enter the forward price, strike, days to expiry, and risk-free rate. Supply volatility to calculate a theoretical price, or supply an observed option price to solve for implied volatility.",
      detail:
        "Black-76 is a pricing model. Its result depends on the inputs and assumptions and may differ from a traded price.",
      example:
        "Changing volatility while keeping other inputs fixed shows how the model price responds; it does not forecast a VIX move.",
    },
    {
      term: "CE (Call) & PE (Put)",
      tag: "Option Side",
      explanation:
        "A Call generally benefits from a rise in its underlying; a Put generally benefits from a fall. Either can lose value as time passes or volatility changes.",
      detail:
        "Option value also depends on strike, time to expiry, volatility, and rates. QuantAI does not place or execute orders.",
    },
    {
      term: "Implied Volatility (IV %)",
      tag: "Model Input",
      explanation:
        "IV is the volatility input that makes a pricing model match an option price. Higher IV generally raises both Call and Put model values, all else equal.",
      detail:
        "IV is an annualized model input, not a guaranteed move or a directional forecast; index volatility is not the same as contract-specific IV.",
    },
    {
      term: "Delta / Gamma / Theta / Vega",
      tag: "The Greeks",
      explanation:
        "Delta estimates price sensitivity to the underlying; Gamma describes how Delta changes; Theta estimates time decay; Vega estimates sensitivity to volatility.",
      detail:
        "Greeks are local model sensitivities per option unit. They change as price, time, and volatility change; they are not fixed guarantees.",
      example:
        "A Call Delta of 0.50 suggests about ₹5 per unit for a 10-point underlying move, before other inputs change.",
    },
    {
      term: "ATM, ITM & OTM",
      tag: "Strike Position",
      explanation:
        "ATM is the strike nearest the underlying price. ITM and OTM describe whether exercising the option would have positive or no intrinsic value right now.",
      detail:
        "For Calls, strikes below spot are ITM; for Puts, strikes above spot are ITM. The chain's shading is a visual aid, not a recommendation.",
    },
    {
      term: "Estimated Chain & Missing Fields",
      tag: "Quote Quality",
      explanation:
        "The displayed option premiums are model estimates. Open interest, volume, bid/ask, PCR, and max pain are shown as — when no permitted option-chain data is available.",
      detail:
        "PCR and max pain require real option-chain inputs; they are not inferred from theoretical Black-76 prices.",
    },
  ],
};

export const STRATEGY_LAB_GUIDE: PageGuideContent = {
  title: "How to Use Strategy Lab",
  description:
    "Run a reproducible historical simulation and understand its assumptions, costs, and limits before comparing strategies.",
  items: [
    {
      term: "How to Run a Backtest",
      tag: "Step by Step",
      explanation:
        "Choose a holding mode and notional, provide OHLC price bars with signals, then run the simulation. OHLC means open, high, low, and close for each bar.",
      detail:
        "Results depend on the supplied bars, signals, time ordering, fill rules, and configured cost schedule.",
    },
    {
      term: "STOP_FIRST & Gap-Through-Stop",
      tag: "Conservative Fills",
      explanation:
        "If one bar reaches both a stop and target, the simulator records the stop first. If price opens beyond a stop, the fill uses the worse open rather than the requested stop.",
      detail:
        "This is a conservative bar-level assumption; OHLC data cannot reveal the exact intrabar path or guarantee real execution.",
    },
    {
      term: "Reading R Colors in Trades",
      tag: "Metrics",
      explanation:
        "R measures each result against its planned risk. Net R accounts for modeled costs; review drawdown and trade count alongside the total.",
      detail:
        "Backtests are historical simulations of the supplied inputs, not evidence of future performance or executable returns.",
    },
  ],
};
