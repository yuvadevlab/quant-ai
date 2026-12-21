/**
 * @file apps/api/src/modules/options/options.controller.ts
 * @description HTTP controller for option analytics and Black-76 Greeks endpoints.
 */

import { Body, Controller, Headers, Post, UsePipes } from "@nestjs/common";
import {
  optionGreeksRequestSchema,
  type OptionGreeksRequestInput,
} from "@quant-ai/validation";
import { ZodValidationPipe } from "../../common/zod-validation.pipe";
import { OptionsService } from "./options.service";

@Controller("options")
export class OptionsController {
  constructor(private readonly optionsService: OptionsService) {}

  @Post("greeks")
  @UsePipes(new ZodValidationPipe(optionGreeksRequestSchema))
  computeGreeks(
    @Body() body: OptionGreeksRequestInput,
    @Headers("authorization") authorization?: string,
  ) {
    return this.optionsService.computeGreeks(body, authorization);
  }
}
