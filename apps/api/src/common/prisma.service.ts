/**
 * @file apps/api/src/common/prisma.service.ts
 * @description Shared NestJS PrismaClient lifecycle wrapper connected to PostgreSQL.
 */

import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@quant-ai/database";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit(): Promise<void> {
    if (!process.env.DATABASE_URL) return;
    try {
      await this.$connect();
    } catch {
      // Allow API to boot in degraded mode and surface database status via /health?deep=true.
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  async isHealthy(): Promise<boolean> {
    if (!process.env.DATABASE_URL) return false;
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
