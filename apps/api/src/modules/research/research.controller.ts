/**
 * @file apps/api/src/modules/research/research.controller.ts
 * @description HTTP endpoints for authenticated, personal stock-research watchlists.
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  UsePipes,
} from "@nestjs/common";
import { createWatchlistItemSchema, type CreateWatchlistItemInput } from "@quant-ai/validation";
import { ZodValidationPipe } from "../../common/zod-validation.pipe";
import { ResearchService } from "./research.service";

/** Serves the research watchlist API. */
@Controller("research")
export class ResearchController {
  constructor(private readonly researchService: ResearchService) {}

  @Get()
  listWatchlist(@Headers("authorization") authorization?: string) {
    return this.researchService.listWatchlist(authorization);
  }

  @Post()
  @UsePipes(new ZodValidationPipe(createWatchlistItemSchema))
  addWatchlistItem(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: CreateWatchlistItemInput,
  ) {
    return this.researchService.addWatchlistItem(authorization, body);
  }

  @Delete(":id")
  removeWatchlistItem(
    @Headers("authorization") authorization: string | undefined,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.researchService.removeWatchlistItem(authorization, id);
  }
}
