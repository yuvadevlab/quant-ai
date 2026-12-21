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
import { PredictionsService } from "./modules/predictions/predictions.service";
import { PredictionsRepository } from "./modules/predictions/predictions.repository";
import { StrategyLabController } from "./modules/strategy-lab/strategy-lab.controller";
import { StrategyLabService } from "./modules/strategy-lab/strategy-lab.service";
import { StrategyLabRepository } from "./modules/strategy-lab/strategy-lab.repository";
import { NewsController } from "./modules/news/news.controller";
import { NewsService } from "./modules/news/news.service";
import { NewsRepository } from "./modules/news/news.repository";
import { AssistantController } from "./modules/assistant/assistant.controller";
import { AssistantService } from "./modules/assistant/assistant.service";
import { McpController } from "./modules/mcp/mcp.controller";
import { AuthController } from "./modules/auth/auth.controller";
import { AuthService } from "./modules/auth/auth.service";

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
    StrategyLabController,
    NewsController,
    AssistantController,
    AuthController,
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
    PredictionsRepository,
    PredictionsService,
    StrategyLabRepository,
    StrategyLabService,
    NewsRepository,
    NewsService,
    AssistantService,
    AuthService,
  ],
})
export class AppModule {}
