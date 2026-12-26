/**
 * @file apps/api/src/modules/health/health.controller.ts
 * @description Dual liveness and readiness probe (/health & /api/v1/health).
 * Shallow by default; pass ?deep=true to actively probe PostgreSQL and quant-engine.
 */

import { Controller, Get, HttpCode, HttpStatus, Query } from "@nestjs/common";
import {
  DEFAULT_HTTP_TIMEOUTS,
  DEFAULT_SERVICE_URLS,
  APP_ID,
  QuantEngineRoute,
} from "@quant-ai/shared-types";
import { PrismaService } from "../../common/prisma.service";

@Controller()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(["health", "api/v1/health"])
  @HttpCode(HttpStatus.OK)
  async getHealth(@Query("deep") deep?: string) {
    let engineStatus = "skipped";
    let dbStatus = "skipped";

    if (deep === "true") {
      dbStatus = (await this.prisma.isHealthy()) ? "connected" : "unreachable";

      const engineUrl = (process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE).replace(
        /\/+$/,
        "",
      );
      try {
        const res = await fetch(`${engineUrl}${QuantEngineRoute.HEALTH}`, {
          signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.HEALTH_PROBE_MS),
        });
        engineStatus = res.ok ? "connected" : "unreachable";
      } catch {
        engineStatus = "unreachable";
      }
    }

    const degraded = engineStatus === "unreachable" || dbStatus === "unreachable";
    return {
      status: degraded ? "degraded" : "ok",
      service: `${APP_ID}-api`,
      port: Number(process.env.API_PORT ?? process.env.PORT ?? 4003),
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: {
        database: dbStatus,
        quantEngine: engineStatus,
      },
    };
  }
}
