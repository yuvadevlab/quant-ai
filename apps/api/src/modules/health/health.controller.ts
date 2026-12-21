/**
 * @file apps/api/src/modules/health/health.controller.ts
 * @description Dual liveness and readiness probe (/health & /api/v1/health).
 * Shallow by default (zero DB/downstream calls to keep idle/container cost minimal);
 * pass ?deep=true to actively probe downstream dependencies.
 */

import { Controller, Get, HttpCode, HttpStatus, Query } from "@nestjs/common";
import {
  DEFAULT_HTTP_TIMEOUTS,
  DEFAULT_SERVICE_URLS,
} from "@quant-ai/config-defaults";
import { HttpHeaderKey, QuantEngineRoute } from "@quant-ai/shared-types";

@Controller()
export class HealthController {
  @Get(["health", "api/v1/health"])
  @HttpCode(HttpStatus.OK)
  async getHealth(@Query("deep") deep?: string) {
    let engineStatus = "skipped";
    const dbStatus = deep === "true" ? "unconfigured" : "skipped";

    if (deep === "true") {
      const engineUrl = (
        process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE
      ).replace(/\/+$/, "");
      try {
        const res = await fetch(`${engineUrl}${QuantEngineRoute.HEALTH}`, {
          headers: {
            [HttpHeaderKey.INTERNAL_ENGINE_KEY]:
              process.env.QUANT_ENGINE_INTERNAL_KEY ?? "",
          },
          signal: AbortSignal.timeout(DEFAULT_HTTP_TIMEOUTS.HEALTH_PROBE_MS),
        });
        engineStatus = res.ok ? "connected" : "unreachable";
      } catch {
        engineStatus = "unreachable";
      }
    }

    const degraded = engineStatus === "unreachable";
    return {
      status: degraded ? "degraded" : "ok",
      service: "quant-ai-api",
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
