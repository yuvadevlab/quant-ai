/**
 * @file apps/api/src/app.module.ts
 * @description Root NestJS 11 module wiring QuantAI API controllers, services, repositories, and rate limits.
 */

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { PrismaService } from "./common/prisma.service";
import { RealtimeEventsService } from "./common/realtime-events.service";
import { SchedulerService } from "./common/scheduler.service";
import { EventsController } from "./modules/events/events.controller";
import { HealthController } from "./modules/health/health.controller";
import { MarketController } from "./modules/market/market.controller";
import { MarketService } from "./modules/market/market.service";
import { MarketRepository } from "./modules/market/market.repository";
import { YahooDelayedAdapter } from "./modules/market-data/yahoo-delayed.adapter";
import { MarketDataEngine } from "./modules/market-data/market-data.engine";
import { SourcesController } from "./modules/sources/sources.controller";
import { SourcesService } from "./modules/sources/sources.service";
import { SourcesRepository } from "./modules/sources/sources.repository";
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
import { AssistantRepository } from "./modules/assistant/assistant.repository";
import { AssistantService } from "./modules/assistant/assistant.service";
import { McpController } from "./modules/mcp/mcp.controller";
import { AuthController } from "./modules/auth/auth.controller";
import { AuthService } from "./modules/auth/auth.service";
import { ProfileController } from "./modules/profile/profile.controller";
import { ProfileService } from "./modules/profile/profile.service";
import { ProfileRepository } from "./modules/profile/profile.repository";
import { ResearchController } from "./modules/research/research.controller";
import { ResearchRepository } from "./modules/research/research.repository";
import { ResearchService } from "./modules/research/research.service";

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
    EventsController,
    MarketController,
    SourcesController,
    FreshnessController,
    OptionsController,
    ConfigConsoleController,
    PredictionsController,
    StrategyLabController,
    NewsController,
    AssistantController,
    AuthController,
    ProfileController,
    ResearchController,
    McpController,
  ],
  providers: [
    PrismaService,
    RealtimeEventsService,
    SchedulerService,
    YahooDelayedAdapter,
    MarketDataEngine,
    SourcesRepository,
    SourcesService,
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
    AssistantRepository,
    AssistantService,
    AuthService,
    ProfileRepository,
    ProfileService,
    ResearchRepository,
    ResearchService,
  ],
})
export class AppModule {}
