/**
 * @file apps/api/src/main.ts
 * @description Bootstrap entry point for QuantAI NestJS 11 API (:4003).
 */

import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { ApiRoute } from "@quant-ai/shared-types";
import { AppModule } from "./app.module";
import { HttpExceptionFilter } from "./common/http-exception.filter";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? "http://localhost:3003")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({ origin: allowedOrigins, credentials: true });
  app.setGlobalPrefix(ApiRoute.PREFIX.replace(/^\//, ""), {
    exclude: ["health", "api/v1/health"],
  });
  app.useGlobalFilters(new HttpExceptionFilter());

  const port = Number(process.env.API_PORT ?? process.env.PORT ?? 4003);
  await app.listen(port);
  new Logger("Bootstrap").log(`QuantAI API listening on http://localhost:${port}`);
}

void bootstrap();
