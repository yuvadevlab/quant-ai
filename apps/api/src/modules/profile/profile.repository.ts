/**
 * @file apps/api/src/modules/profile/profile.repository.ts
 * @description Persists user preferences (theme, currency, exchange, horizon, instrument) in PostgreSQL.
 */

import { Injectable } from "@nestjs/common";
import {
  CallHorizon,
  CurrencyCode,
  Exchange,
  InstrumentFocus,
  ThemePreference,
} from "@quant-ai/database";
import { PrismaService } from "../../common/prisma.service";

export interface ProfilePreferencesPayload {
  readonly theme?: ThemePreference;
  readonly currency?: CurrencyCode;
  readonly defaultExchange?: Exchange;
  readonly defaultHorizon?: CallHorizon;
  readonly defaultInstrument?: InstrumentFocus;
  readonly timezone?: string;
}

@Injectable()
export class ProfileRepository {
  constructor(private readonly prisma: PrismaService) {}

  async ensureUser(input: {
    readonly portalSub: string;
    readonly email: string;
    readonly name?: string;
    readonly role?: string;
  }) {
    return this.prisma.user.upsert({
      where: { portalSub: input.portalSub },
      update: {
        email: input.email,
        name: input.name ?? undefined,
      },
      create: {
        portalSub: input.portalSub,
        email: input.email,
        name: input.name,
        role: input.role ?? "member",
      },
    });
  }

  async getPreferences(userId: string) {
    const existing = await this.prisma.userPreference.findUnique({
      where: { userId },
    });
    if (existing) return existing;
    return this.prisma.userPreference.create({
      data: { userId },
    });
  }

  async upsertPreferences(userId: string, data: ProfilePreferencesPayload) {
    return this.prisma.userPreference.upsert({
      where: { userId },
      update: {
        theme: data.theme,
        currency: data.currency,
        defaultExchange: data.defaultExchange,
        defaultHorizon: data.defaultHorizon,
        defaultInstrument: data.defaultInstrument,
        timezone: data.timezone,
      },
      create: {
        userId,
        theme: data.theme ?? ThemePreference.LIGHT,
        currency: data.currency ?? CurrencyCode.INR,
        defaultExchange: data.defaultExchange ?? Exchange.NSE,
        defaultHorizon: data.defaultHorizon ?? CallHorizon.SWING,
        defaultInstrument: data.defaultInstrument ?? InstrumentFocus.EQUITY,
        timezone: data.timezone ?? "Asia/Kolkata",
      },
    });
  }
}
