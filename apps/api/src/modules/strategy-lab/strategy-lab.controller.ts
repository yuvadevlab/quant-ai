/**
 * @file apps/api/src/modules/strategy-lab/strategy-lab.controller.ts
 * @description HTTP controller exposing strategy catalog and backtest execution routes.
 */

import { Body, Controller, Get, Headers, Post, UsePipes } from "@nestjs/common";
import {
  backtestRequestSchema,
  type BacktestRequestInput,
} from "@quant-ai/validation";
import { ZodValidationPipe } from "../../common/zod-validation.pipe";
import { StrategyLabService } from "./strategy-lab.service";

@Controller()
export class StrategyLabController {
  constructor(private readonly strategyLabService: StrategyLabService) {}

  @Get("strategies")
  listStrategies() {
    return this.strategyLabService.listStrategies();
  }

  @Post("backtests")
  @UsePipes(new ZodValidationPipe(backtestRequestSchema))
  runBacktest(
    @Body() body: BacktestRequestInput,
    @Headers("authorization") authorization?: string,
  ) {
    return this.strategyLabService.runBacktest(body, authorization);
  }
}
