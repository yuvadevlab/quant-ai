/**
 * @file apps/api/src/app.module.ts
 * @description Root NestJS 11 module wiring QuantAI API controllers, services, repositories, and rate limits.
 */

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { HealthController } from "./modules/health/health.controller.js";
import { MarketController } from "./modules/market/market.controller.js";
import { MarketService } from "./modules/market/market.service.js";
import { MarketRepository } from "./modules/market/market.repository.js";
import { UpstoxAdapter } from "./modules/market-data/upstox.adapter.js";
import { FreshnessController } from "./modules/freshness/freshness.controller.js";
import { FreshnessService } from "./modules/freshness/freshness.service.js";
import { FreshnessRepository } from "./modules/freshness/freshness.repository.js";
import { OptionsController } from "./modules/options/options.controller.js";
import { OptionsService } from "./modules/options/options.service.js";
import { OptionsRepository } from "./modules/options/options.repository.js";
import { ConfigConsoleController } from "./modules/config/config-console.controller.js";
import { ConfigConsoleService } from "./modules/config/config-console.service.js";
import { ConfigConsoleRepository } from "./modules/config/config-console.repository.js";
import { PredictionsController } from "./modules/predictions/predictions.controller.js";
import { McpController } from "./modules/mcp/mcp.controller.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      { name: "default", ttl: 60_000, limit: 60 },
      { name: "auth", ttl: 60_000, limit: 5 },
    ]),
  ],
  controllers: [
    HealthController,
    MarketController,
    FreshnessController,
    OptionsController,
    ConfigConsoleController,
    PredictionsController,
    McpController,
  ],
  providers: [
    UpstoxAdapter,
    MarketRepository,
    MarketService,
    FreshnessRepository,
    FreshnessService,
    OptionsRepository,
    OptionsService,
    ConfigConsoleRepository,
    ConfigConsoleService,
  ],
})
export class AppModule {}
