/**
 * @file apps/api/src/modules/options/options.service.ts
 * @description Domain service mapping API option requests to quant-engine payloads.
 */

import { Injectable } from "@nestjs/common";
import type { OptionGreeksRequestInput } from "@quant-ai/validation";
import { OptionsRepository } from "./options.repository";

@Injectable()
export class OptionsService {
  constructor(private readonly repository: OptionsRepository) {}

  computeGreeks(input: OptionGreeksRequestInput, authorization?: string) {
    return this.repository.computeGreeks(
      {
        forward: input.forward,
        strike: input.strike,
        time_to_expiry_years: input.daysToExpiry / 365,
        risk_free_rate: input.riskFreeRate,
        sigma: input.sigma,
        market_price: input.marketPrice,
        side: input.side,
      },
      authorization,
    );
  }
}
