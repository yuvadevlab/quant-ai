/**
 * @file apps/api/src/modules/research/research.service.ts
 * @description Authenticates personal watchlist access and returns explicit unavailable market data.
 */

import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Prisma } from "@quant-ai/database";
import { DataFreshness, type WatchlistItemDto } from "@quant-ai/shared-types";
import { AuthService } from "../auth/auth.service";
import { ProfileRepository } from "../profile/profile.repository";
import { ResearchRepository } from "./research.repository";

/** Watchlist operations scoped to the authenticated Portal user. */
@Injectable()
export class ResearchService {
  constructor(
    private readonly repository: ResearchRepository,
    private readonly authService: AuthService,
    private readonly profileRepository: ProfileRepository,
  ) {}

  private async resolveUserId(authorization?: string): Promise<string> {
    const claims = this.authService.decodeBearerClaims(authorization);
    if (!claims.authenticated || !claims.user) {
      throw new UnauthorizedException("Valid Portal Bearer token required");
    }
    const user = await this.profileRepository.ensureUser({
      portalSub: claims.user.id || claims.user.email,
      email: claims.user.email,
      name: claims.user.name,
      role: claims.user.role,
    });
    return user.id;
  }

  async listWatchlist(authorization?: string): Promise<WatchlistItemDto[]> {
    const items = await this.repository.listWatchlist(await this.resolveUserId(authorization));
    return items.map((item) => this.toDto(item));
  }

  async addWatchlistItem(
    authorization: string | undefined,
    input: { readonly symbol: string; readonly company: string },
  ): Promise<WatchlistItemDto> {
    const userId = await this.resolveUserId(authorization);
    try {
      const item = await this.repository.createWatchlistItem({ userId, ...input });
      return this.toDto(item);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("Symbol is already in this watchlist");
      }
      throw error;
    }
  }

  async removeWatchlistItem(authorization: string | undefined, id: string) {
    const result = await this.repository.deleteWatchlistItem(
      id,
      await this.resolveUserId(authorization),
    );
    if (result.count === 0) {
      throw new NotFoundException("Watchlist item was not found");
    }
    return { deleted: true, id };
  }

  private toDto(item: {
    readonly id: string;
    readonly symbol: string;
    readonly company: string;
  }): WatchlistItemDto {
    return {
      id: item.id,
      symbol: item.symbol,
      company: item.company,
      price: null,
      changePct: null,
      signal: null,
      coverageStatus: null,
      freshness: DataFreshness.UNAVAILABLE,
    };
  }
}
