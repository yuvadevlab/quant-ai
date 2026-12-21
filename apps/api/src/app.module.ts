/**
 * @file apps/api/src/app.module.ts
 * @description Root NestJS 11 module wiring QuantAI API controllers, services, repositories, and rate limits.
 */

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { HealthController } from "./modules/health/health.controller";
import { MarketController } from "./modules/market/market.controller";
import { MarketService } from "./modules/market/market.service";
import { MarketRepository } from "./modules/market/market.repository";
import { UpstoxAdapter } from "./modules/market-data/upstox.adapter";
import { FyersAdapter } from "./modules/market-data/fyers.adapter";
import { DhanAdapter } from "./modules/market-data/dhan.adapter";
import { FreshnessController } from "./modules/freshness/freshness.controller";
import { FreshnessService } from "./modules/freshness/freshness.service";
import { FreshnessRepository } from "./modules/freshness/freshness.repository";
import { OptionsController } from "./modules/options/options.controller";
import { OptionsService } from "./modules/options/options.service";
import { OptionsRepository } from "./modules/options/options.repository";
import { ConfigConsoleController } from "./modules/config/config-console.controller";
import { ConfigConsoleService } from "./modules/config/config-console.service";
import { ConfigConsoleRepository } from "./modules/config/config-console.repository";
import { PredictionsController } from "./modules/predictions/predictions.controller";
import { McpController } from "./modules/mcp/mcp.controller";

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
    FyersAdapter,
    DhanAdapter,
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
