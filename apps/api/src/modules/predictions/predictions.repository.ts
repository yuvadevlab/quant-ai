/**
 * @file apps/api/src/modules/predictions/predictions.repository.ts
 * @description PostgreSQL-backed immutable prediction ledger, live movement tracker, and performance rollup.
 */

import { createHash } from "node:crypto";
import { Injectable, NotFoundException } from "@nestjs/common";
import {
  CallHorizon,
  ConfigStatus,
  DataFreshness,
  Exchange,
  PredictionEventType,
  PredictionStatus,
  TradeDirection,
  TradeOutcome,
} from "@quant-ai/database";
import {
  ConfigNamespace,
  DEFAULT_CONFIG_BASELINES,
  DEFAULT_SERVICE_URLS,
  type PerformanceSummaryResponse,
} from "@quant-ai/shared-types";
import { PrismaService } from "../../common/prisma.service";
import { SourcesRepository } from "../sources/sources.repository";

export interface ScannerSetup {
  readonly symbol: string;
  readonly name: string;
  readonly sector: string;
  readonly direction: "LONG" | "SHORT";
  readonly horizon: string;
  readonly strategySlug: string;
  readonly strategyName: string;
  readonly strategyVersion: string;
  readonly suggestedEntry: number;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly riskReward: number;
  readonly atr14: number;
  readonly ema9: number;
  readonly ema21: number;
  readonly structureEvent: string;
  readonly confidence: string;
  readonly freshness: string;
  readonly sourceTs: string;
  readonly scannedAt: string;
  readonly reasoning: string;
}

export interface PredictionResourceItem {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly source: string;
  readonly publishedAt: string | null;
}

export interface PredictionListItem {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly direction: string;
  readonly horizon: string;
  readonly status: string;
  readonly strategyName: string;
  readonly strategyVersion: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly moveFromEntryPct: number | null;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly riskReward: number;
  readonly reasoning: string;
  readonly invalidationConditions: string;
  readonly confidenceMethodology: string;
  readonly publishedAt: string;
  readonly freshness: string;
  readonly resources: readonly PredictionResourceItem[];
}

@Injectable()
export class PredictionsRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sourcesRepository: SourcesRepository,
  ) {}

  private engineBaseUrl(): string {
    return (
      process.env.QUANT_ENGINE_URL ?? DEFAULT_SERVICE_URLS.QUANT_ENGINE
    ).replace(/\/+$/, "");
  }

  async findAll(): Promise<readonly PredictionListItem[]> {
    const rows = await this.prisma.prediction.findMany({
      include: {
        instrument: true,
        strategyVersion: { include: { strategy: true } },
        dataSnapshot: true,
      },
      orderBy: { publishedAt: "desc" },
      take: 100,
    });

    const crawledItems = this.sourcesRepository.listItems(50);

    return rows.map((row) => {
      const indexKey = row.instrument.symbol.split(" ")[0] ?? row.instrument.symbol;
      const matchedResources = crawledItems
        .filter((item) => item.symbols.includes(indexKey))
        .slice(0, 6)
        .map((item) => ({
          id: item.id,
          title: item.title,
          url: item.url,
          source: item.source,
          publishedAt: item.publishedAt,
        }));

      return {
        id: row.id,
        symbol: row.instrument.symbol,
        name: row.instrument.name,
        direction: row.direction,
        horizon: row.horizon,
        status: row.status,
        strategyName: row.strategyVersion.strategy.name,
        strategyVersion: row.strategyVersion.version,
        suggestedEntry: Number(row.suggestedEntry),
        currentPrice:
          row.currentPrice !== null ? Number(row.currentPrice) : null,
        moveFromEntryPct:
          row.moveFromEntryPct !== null ? Number(row.moveFromEntryPct) : null,
        stopLoss: Number(row.stopLoss),
        targets: Array.isArray(row.targetsJson)
          ? (row.targetsJson as number[]).map(Number)
          : [],
        riskReward: Number(row.riskReward),
        reasoning: row.reasoning,
        invalidationConditions: row.invalidationConditions,
        confidenceMethodology: row.confidenceMethodology,
        publishedAt: row.publishedAt.toISOString(),
        freshness: row.dataSnapshot.freshness,
        resources: matchedResources,
      };
    });
  }

  async findById(id: string): Promise<PredictionListItem> {
    const all = await this.findAll();
    const match = all.find((item) => item.id === id);
    if (!match) {
      throw new NotFoundException(`Prediction not found: ${id}`);
    }
    return match;
  }

  async fetchScannerSetups(): Promise<readonly ScannerSetup[]> {
    const res = await fetch(`${this.engineBaseUrl()}/compute/scan`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ min_risk_reward: 1.5, max_calls: 6 }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { setups?: ScannerSetup[] };
    return Array.isArray(data.setups) ? data.setups : [];
  }

  async fetchLatestPrices(
    symbols: readonly string[],
  ): Promise<Record<string, number>> {
    if (symbols.length === 0) return {};
    const query = encodeURIComponent(symbols.join(","));
    const res = await fetch(
      `${this.engineBaseUrl()}/market/latest-prices?symbols=${query}`,
      { signal: AbortSignal.timeout(15_000) },
    );
    if (!res.ok) return {};
    const data = (await res.json()) as { prices?: Record<string, number> };
    return data.prices ?? {};
  }

  private async ensureBaselineConfigVersion() {
    const existing = await this.prisma.configVersion.findFirst({
      where: {
        namespace: ConfigNamespace.STRATEGY_PARAMETERS,
        status: ConfigStatus.ACTIVE,
      },
      orderBy: { version: "desc" },
    });
    if (existing) return existing;
    return this.prisma.configVersion.create({
      data: {
        namespace: ConfigNamespace.STRATEGY_PARAMETERS,
        version: 1,
        status: ConfigStatus.ACTIVE,
        payloadJson: DEFAULT_CONFIG_BASELINES[
          ConfigNamespace.STRATEGY_PARAMETERS
        ] as object,
        reason: "Initial v1 strategy parameter baseline",
        createdBy: "system",
      },
    });
  }

  private async ensureStrategyVersion(setup: ScannerSetup) {
    const strategy = await this.prisma.strategyDefinition.upsert({
      where: { slug: setup.strategySlug },
      update: {},
      create: {
        slug: setup.strategySlug,
        name: setup.strategyName,
        horizon: CallHorizon.SWING,
        description:
          "Deterministic EMA(9)/EMA(21) trend alignment with 1.5×ATR(14) stop-loss and 3.0×ATR target.",
      },
    });
    const existing = await this.prisma.strategyVersion.findUnique({
      where: {
        strategyId_version: {
          strategyId: strategy.id,
          version: setup.strategyVersion,
        },
      },
    });
    if (existing) return existing;
    const params = {
      emaFast: 9,
      emaSlow: 21,
      atrPeriod: 14,
      stopAtrMult: 1.5,
      targetAtrMult: 3.0,
    };
    const codeHash = createHash("sha256")
      .update(`${setup.strategySlug}:${setup.strategyVersion}:${JSON.stringify(params)}`)
      .digest("hex");
    return this.prisma.strategyVersion.create({
      data: {
        strategyId: strategy.id,
        version: setup.strategyVersion,
        paramsJson: params,
        codeHash,
      },
    });
  }

  async publishScanSetups(setups: readonly ScannerSetup[]) {
    if (setups.length === 0) return { created: 0, skipped: 0 };
    const configVersion = await this.ensureBaselineConfigVersion();
    let created = 0;
    let skipped = 0;

    for (const setup of setups) {
      const instrument = await this.prisma.instrument.upsert({
        where: {
          exchange_symbol: { exchange: Exchange.NSE, symbol: setup.symbol },
        },
        update: { name: setup.name, sector: setup.sector },
        create: {
          exchange: Exchange.NSE,
          symbol: setup.symbol,
          name: setup.name,
          segment: "INDEX_OPTION",
          sector: setup.sector,
        },
      });

      const activeDuplicate = await this.prisma.prediction.findFirst({
        where: {
          instrumentId: instrument.id,
          direction:
            setup.direction === "LONG"
              ? TradeDirection.LONG
              : TradeDirection.SHORT,
          status: { in: [PredictionStatus.PUBLISHED, PredictionStatus.TRIGGERED] },
        },
      });
      if (activeDuplicate) {
        skipped += 1;
        continue;
      }

      const strategyVersion = await this.ensureStrategyVersion(setup);
      const checksum = createHash("sha256")
        .update(JSON.stringify(setup))
        .digest("hex");

      const snapshot = await this.prisma.dataSnapshot.create({
        data: {
          instrumentId: instrument.id,
          sourceId: "yahoo-delayed-b76",
          freshness: DataFreshness.ESTIMATED,
          sourceTs: new Date(setup.sourceTs),
          providerTs: new Date(setup.sourceTs),
          payloadJson: setup as unknown as object,
          checksum,
        },
      });

      const prediction = await this.prisma.prediction.create({
        data: {
          instrumentId: instrument.id,
          strategyVersionId: strategyVersion.id,
          configVersionId: configVersion.id,
          dataSnapshotId: snapshot.id,
          direction:
            setup.direction === "LONG"
              ? TradeDirection.LONG
              : TradeDirection.SHORT,
          horizon: CallHorizon.INTRADAY,
          status: PredictionStatus.PUBLISHED,
          entryCondition: `Enter ${setup.direction} near ${setup.suggestedEntry}`,
          suggestedEntry: setup.suggestedEntry,
          currentPrice: setup.suggestedEntry,
          moveFromEntryPct: 0,
          stopLoss: setup.stopLoss,
          targetsJson: [...setup.targets],
          riskReward: setup.riskReward,
          invalidationConditions: `Close beyond stop-loss ${setup.stopLoss} invalidates the setup.`,
          reasoning: setup.reasoning,
          confidenceMethodology: `EMA_ATR_STRUCTURE (${setup.confidence})`,
          events: {
            create: {
              eventType: PredictionEventType.PUBLISHED,
              price: setup.suggestedEntry,
              dataSnapshotId: snapshot.id,
              payloadJson: { note: setup.reasoning },
            },
          },
        },
      });

      await this.prisma.simulatedTrade.create({
        data: {
          predictionId: prediction.id,
          entryPrice: setup.suggestedEntry,
          outcome: TradeOutcome.OPEN,
        },
      });

      created += 1;
    }

    return { created, skipped };
  }

  async refreshActivePredictions() {
    const active = await this.prisma.prediction.findMany({
      where: {
        status: { in: [PredictionStatus.PUBLISHED, PredictionStatus.TRIGGERED] },
      },
      include: { instrument: true, simulatedTrade: true },
    });
    if (active.length === 0) return { updated: 0 };

    const symbols = Array.from(
      new Set(
        active.map(
          (p) => p.instrument.symbol.split(" ")[0] ?? p.instrument.symbol,
        ),
      ),
    );
    const prices = await this.fetchLatestPrices(symbols);
    let updated = 0;

    for (const pred of active) {
      const indexSymbol =
        pred.instrument.symbol.split(" ")[0] ?? pred.instrument.symbol;
      const latestIndex = prices[indexSymbol];
      if (latestIndex === undefined || latestIndex <= 0) continue;

      // Do not overwrite option premium with underlying index spot price.
      // Option LTP tracking requires a live option-chain feed or manual price update.
      await this.prisma.prediction.update({
        where: { id: pred.id },
        data: { lastTrackedAt: new Date() },
      });
      updated += 1;
    }

    return { updated };
  }

  async updateExactLtp(
    id: string,
    input: { readonly ltp: number; readonly setAsEntry?: boolean },
  ): Promise<PredictionListItem> {
    const pred = await this.prisma.prediction.findUnique({
      where: { id },
      include: { instrument: true, simulatedTrade: true },
    });
    if (!pred) {
      throw new NotFoundException(`Prediction not found: ${id}`);
    }

    const ltp = Number(input.ltp.toFixed(2));
    const now = new Date();
    const isLong = pred.direction === TradeDirection.LONG;

    if (input.setAsEntry) {
      const stopLoss = Number((isLong ? ltp * 0.75 : ltp * 1.25).toFixed(2));
      const target1 = Number((isLong ? ltp * 1.5 : ltp * 0.5).toFixed(2));
      const target2 = Number((isLong ? ltp * 1.8 : ltp * 0.2).toFixed(2));
      const risk = Math.max(Math.abs(ltp - stopLoss), 0.01);
      const riskReward = Number((Math.abs(target1 - ltp) / risk).toFixed(2));
      const payload = {
        ltp,
        setAsEntry: true,
        previousEntry: Number(pred.suggestedEntry),
        source: "manual-exact-ltp",
        recordedAt: now.toISOString(),
      };
      const checksum = createHash("sha256")
        .update(JSON.stringify(payload))
        .digest("hex");

      const snapshot = await this.prisma.dataSnapshot.create({
        data: {
          instrumentId: pred.instrumentId,
          sourceId: "manual-exact-ltp",
          freshness: DataFreshness.LIVE,
          sourceTs: now,
          providerTs: now,
          payloadJson: payload,
          checksum,
        },
      });

      await this.prisma.prediction.update({
        where: { id },
        data: {
          dataSnapshotId: snapshot.id,
          suggestedEntry: ltp,
          entryCondition: `Enter ${pred.direction} near ${ltp}`,
          stopLoss,
          targetsJson: [target1, target2],
          riskReward,
          invalidationConditions: `Close beyond stop-loss ${stopLoss} invalidates the setup.`,
          currentPrice: ltp,
          moveFromEntryPct: 0,
          maxFavorablePct: 0,
          maxAdversePct: 0,
          lastTrackedAt: now,
          status: PredictionStatus.PUBLISHED,
          events: {
            create: {
              eventType: PredictionEventType.PRICE_UPDATED,
              price: ltp,
              dataSnapshotId: snapshot.id,
              payloadJson: payload,
            },
          },
        },
      });

      if (pred.simulatedTrade) {
        await this.prisma.simulatedTrade.update({
          where: { predictionId: id },
          data: {
            entryPrice: ltp,
            exitPrice: null,
            outcome: TradeOutcome.OPEN,
            grossPnlPct: 0,
            netR: 0,
            closedAt: null,
          },
        });
      }

      return this.findById(id);
    }

    const entry = Number(pred.suggestedEntry);
    const sl = Number(pred.stopLoss);
    const targets = Array.isArray(pred.targetsJson)
      ? (pred.targetsJson as number[]).map(Number)
      : [];
    const target1 = targets[0] ?? (isLong ? entry * 1.5 : entry * 0.5);
    const movePct = isLong
      ? ((ltp - entry) / Math.max(entry, 0.01)) * 100
      : ((entry - ltp) / Math.max(entry, 0.01)) * 100;
    const roundedMovePct = Number(movePct.toFixed(4));

    const prevFavorable =
      pred.maxFavorablePct !== null ? Number(pred.maxFavorablePct) : 0;
    const prevAdverse =
      pred.maxAdversePct !== null ? Number(pred.maxAdversePct) : 0;
    const maxFavorablePct = Math.max(prevFavorable, roundedMovePct);
    const maxAdversePct = Math.min(prevAdverse, roundedMovePct);

    let nextStatus = pred.status;
    let statusEvent: PredictionEventType | null = null;
    if (
      pred.status === PredictionStatus.PUBLISHED ||
      pred.status === PredictionStatus.TRIGGERED
    ) {
      if ((isLong && ltp >= target1) || (!isLong && ltp <= target1)) {
        nextStatus = PredictionStatus.TARGET_HIT;
        statusEvent = PredictionEventType.TARGET_HIT;
      } else if ((isLong && ltp <= sl) || (!isLong && ltp >= sl)) {
        nextStatus = PredictionStatus.STOP_HIT;
        statusEvent = PredictionEventType.STOP_HIT;
      } else if (pred.status === PredictionStatus.PUBLISHED) {
        nextStatus = PredictionStatus.TRIGGERED;
        statusEvent = PredictionEventType.TRIGGERED;
      }
    }

    const eventsToCreate: Array<{
      eventType: PredictionEventType;
      price: number;
      payloadJson: object;
    }> = [
      {
        eventType: PredictionEventType.PRICE_UPDATED,
        price: ltp,
        payloadJson: {
          source: "manual-exact-ltp",
          previousPrice: pred.currentPrice !== null ? Number(pred.currentPrice) : null,
          moveFromEntryPct: roundedMovePct,
        },
      },
    ];
    if (statusEvent) {
      eventsToCreate.push({
        eventType: statusEvent,
        price: ltp,
        payloadJson: { source: "manual-exact-ltp", moveFromEntryPct: roundedMovePct },
      });
    }

    await this.prisma.prediction.update({
      where: { id },
      data: {
        currentPrice: ltp,
        moveFromEntryPct: roundedMovePct,
        maxFavorablePct,
        maxAdversePct,
        lastTrackedAt: now,
        status: nextStatus,
        events: { create: eventsToCreate },
      },
    });

    if (pred.simulatedTrade) {
      const risk = Math.max(Math.abs(entry - sl), 0.01);
      const pnl = isLong ? ltp - entry : entry - ltp;
      const netR = Number((pnl / risk).toFixed(4));
      const isClosed =
        nextStatus === PredictionStatus.TARGET_HIT ||
        nextStatus === PredictionStatus.STOP_HIT;
      const outcome =
        nextStatus === PredictionStatus.TARGET_HIT
          ? TradeOutcome.TARGET_HIT
          : nextStatus === PredictionStatus.STOP_HIT
            ? TradeOutcome.STOP_HIT
            : TradeOutcome.OPEN;

      await this.prisma.simulatedTrade.update({
        where: { predictionId: id },
        data: {
          outcome,
          grossPnlPct: roundedMovePct,
          netR,
          exitPrice: isClosed ? ltp : null,
          closedAt: isClosed ? now : null,
        },
      });
    }

    return this.findById(id);
  }

  async computePerformanceSummary(): Promise<PerformanceSummaryResponse> {
    const [allPredictions, closedTrades] = await Promise.all([
      this.prisma.prediction.findMany({ select: { status: true } }),
      this.prisma.simulatedTrade.findMany({
        where: { outcome: { not: TradeOutcome.OPEN } },
        orderBy: { closedAt: "asc" },
      }),
    ]);

    const totalPublished = allPredictions.length;
    const triggered = allPredictions.filter(
      (p) => p.status !== PredictionStatus.PUBLISHED,
    ).length;
    const expired = allPredictions.filter(
      (p) => p.status === PredictionStatus.EXPIRED,
    ).length;

    const rValues = closedTrades
      .map((t) => (t.netR !== null ? Number(t.netR) : 0))
      .filter((v) => Number.isFinite(v));

    const wins = rValues.filter((r) => r > 0);
    const losses = rValues.filter((r) => r < 0);
    const grossWin = wins.reduce((a, b) => a + b, 0);
    const grossLoss = Math.abs(losses.reduce((a, b) => a + b, 0));

    let peak = 0;
    let equity = 0;
    let maxDrawdown = 0;
    for (const r of rValues) {
      equity += r;
      if (equity > peak) peak = equity;
      const dd = peak - equity;
      if (dd > maxDrawdown) maxDrawdown = dd;
    }

    return {
      opportunityMetrics: {
        totalPublished,
        triggered,
        missedEntryRate:
          totalPublished > 0 ? Number((expired / totalPublished).toFixed(4)) : null,
      },
      tradeMetrics: {
        closedTrades: closedTrades.length,
        winRate:
          rValues.length > 0
            ? Number((wins.length / rValues.length).toFixed(4))
            : null,
        avgR:
          rValues.length > 0
            ? Number(
                (rValues.reduce((a, b) => a + b, 0) / rValues.length).toFixed(2),
              )
            : null,
        profitFactor:
          grossLoss > 0 ? Number((grossWin / grossLoss).toFixed(2)) : null,
        maxDrawdownR: rValues.length > 0 ? Number(maxDrawdown.toFixed(2)) : null,
      },
    };
  }
}
