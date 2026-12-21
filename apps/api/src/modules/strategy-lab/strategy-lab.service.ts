/**
 * @file apps/api/src/modules/strategy-lab/strategy-lab.service.ts
 * @description Orchestrates validated Strategy Lab backtests and strategy catalog queries.
 */

import { Injectable } from "@nestjs/common";
import { CallHorizon, StrategyValidationStatus } from "@quant-ai/shared-types";
import type { BacktestRequestInput } from "@quant-ai/validation";
import { StrategyLabRepository } from "./strategy-lab.repository";

@Injectable()
export class StrategyLabService {
  constructor(private readonly repository: StrategyLabRepository) {}

  listStrategies() {
    return [
      {
        slug: "bos-pullback",
        name: "BOS Structure Pullback",
        horizon: CallHorizon.INTRADAY,
        validationStatus: StrategyValidationStatus.EXPERIMENTAL,
      },
      {
        slug: "ema-trend-pullback",
        name: "EMA 20 Trend Pullback",
        horizon: CallHorizon.SWING,
        validationStatus: StrategyValidationStatus.EXPERIMENTAL,
      },
    ];
  }

  runBacktest(input: BacktestRequestInput, authorization?: string) {
    return this.repository.runBacktest(
      {
        bars: input.bars,
        signals: input.signals.map((s) => ({
          signal_index: s.signalIndex,
          side: s.side,
          stop_loss: s.stopLoss,
          target: s.target,
          max_hold_bars: s.maxHoldBars,
        })),
        mode: input.mode,
        notional_inr: input.notionalInr,
      },
      authorization,
    );
  }
}
