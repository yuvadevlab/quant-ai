/**
 * @file apps/api/src/modules/research/research.repository.ts
 * @description Persists authenticated users' personal research watchlists.
 */

import { Injectable } from "@nestjs/common";
import type { WatchlistItem } from "@quant-ai/database";
import { PrismaService } from "../../common/prisma.service";

/** Database access for user-owned watchlist records. */
@Injectable()
export class ResearchRepository {
  constructor(private readonly prisma: PrismaService) {}

  listWatchlist(userId: string): Promise<WatchlistItem[]> {
    return this.prisma.watchlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  createWatchlistItem(input: {
    readonly userId: string;
    readonly symbol: string;
    readonly company: string;
  }): Promise<WatchlistItem> {
    return this.prisma.watchlistItem.create({ data: input });
  }

  deleteWatchlistItem(id: string, userId: string): Promise<{ count: number }> {
    return this.prisma.watchlistItem.deleteMany({ where: { id, userId } });
  }
}
