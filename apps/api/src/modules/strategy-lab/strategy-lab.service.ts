/**
 * @file apps/api/src/modules/strategy-lab/strategy-lab.service.ts
 * @description Orchestrates validated Strategy Lab backtests and DB-backed strategy catalog queries.
 */

import { Injectable } from "@nestjs/common";
import {
  StrategyValidationStatus,
  TradeDirection,
  TradeExecutionMode,
} from "@quant-ai/shared-types";
import type { BacktestRequestInput } from "@quant-ai/validation";
import { PrismaService } from "../../common/prisma.service";
import { StrategyLabRepository } from "./strategy-lab.repository";

@Injectable()
export class StrategyLabService {
  constructor(
    private readonly repository: StrategyLabRepository,
    private readonly prisma: PrismaService,
  ) {}

  async listStrategies() {
    const rows = await this.prisma.strategyDefinition.findMany({
      include: {
        versions: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { slug: "asc" },
    });

    return rows.map((row) => ({
      slug: row.slug,
      name: row.name,
      horizon: row.horizon,
      description: row.description,
      validationStatus: row.versions[0]?.validationStatus ?? StrategyValidationStatus.EXPERIMENTAL,
    }));
  }

  runBacktest(input: BacktestRequestInput, authorization?: string) {
    return this.repository.runBacktest(
      {
        bars: input.bars,
        signals: input.signals.map((s) => ({
          signal_index: s.signalIndex,
          side: s.side === TradeDirection.LONG ? TradeDirection.LONG : TradeDirection.SHORT,
          stop_loss: s.stopLoss,
          target: s.target,
          max_hold_bars: s.maxHoldBars,
        })),
        mode:
          input.mode === TradeExecutionMode.DELIVERY
            ? TradeExecutionMode.DELIVERY
            : TradeExecutionMode.INTRADAY,
        notional_inr: input.notionalInr,
      },
      authorization,
    );
  }
}
