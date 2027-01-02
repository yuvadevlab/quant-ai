/**
 * @file apps/api/src/modules/predictions/predictions.repository.ts
 * @description PostgreSQL-backed immutable prediction ledger and performance rollup.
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
  DataSourceId,
  type PerformanceSummaryResponse,
} from "@quant-ai/shared-types";
import { PrismaService } from "../../common/prisma.service";
import { SourcesRepository } from "../sources/sources.repository";
import { fetchScannerSetups } from "./predictions.engine-client";
import { applyExactLtpUpdate, refreshActivePredictionPrices } from "./predictions.ltp.util";
import { computePerformanceRollup } from "./predictions.tracking.util";
import type { PredictionListItem, ScannerSetup } from "./predictions.types";

export type { PredictionListItem, PredictionResourceItem, ScannerSetup } from "./predictions.types";

@Injectable()
export class PredictionsRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sourcesRepository: SourcesRepository,
  ) {}

  fetchScannerSetups = fetchScannerSetups;

  async findAll(): Promise<readonly PredictionListItem[]> {
    const rows = await this.prisma.prediction.findMany({
      include: {
        instrument: true,
        strategyVersion: { include: { strategy: true } },
        dataSnapshot: true,
        events: {
          where: { price: { not: null } },
          orderBy: { eventAt: "asc" },
          select: { eventType: true, eventAt: true, price: true },
        },
      },
      orderBy: { publishedAt: "desc" },
      take: 100,
    });
    const crawledItems = this.sourcesRepository.listItems(50);

    return rows.map((row) => {
      const indexKey = row.instrument.symbol.split(" ")[0] ?? row.instrument.symbol;
      const resources = crawledItems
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
        currentPrice: row.currentPrice !== null ? Number(row.currentPrice) : null,
        moveFromEntryPct: row.moveFromEntryPct !== null ? Number(row.moveFromEntryPct) : null,
        stopLoss: Number(row.stopLoss),
        targets: Array.isArray(row.targetsJson) ? (row.targetsJson as number[]).map(Number) : [],
        riskReward: Number(row.riskReward),
        reasoning: row.reasoning,
        invalidationConditions: row.invalidationConditions,
        confidenceMethodology: row.confidenceMethodology,
        publishedAt: row.publishedAt.toISOString(),
        freshness: row.dataSnapshot.freshness,
        resources,
        priceHistory: row.events
          .filter((ev) => ev.price !== null)
          .map((ev) => ({
            eventType: ev.eventType,
            eventAt: ev.eventAt.toISOString(),
            price: Number(ev.price),
          })),
      };
    });
  }

  async findById(id: string): Promise<PredictionListItem> {
    const match = (await this.findAll()).find((item) => item.id === id);
    if (!match) throw new NotFoundException(`Prediction not found: ${id}`);
    return match;
  }

  private async ensureBaselineConfigVersion() {
    const existing = await this.prisma.configVersion.findFirst({
      where: { namespace: ConfigNamespace.STRATEGY_PARAMETERS, status: ConfigStatus.ACTIVE },
      orderBy: { version: "desc" },
    });
    if (existing) return existing;
    return this.prisma.configVersion.create({
      data: {
        namespace: ConfigNamespace.STRATEGY_PARAMETERS,
        version: 1,
        status: ConfigStatus.ACTIVE,
        payloadJson: DEFAULT_CONFIG_BASELINES[ConfigNamespace.STRATEGY_PARAMETERS] as object,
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
        description: "Deterministic EMA(9)/EMA(21) trend alignment with ATR stops and targets.",
      },
    });
    const existing = await this.prisma.strategyVersion.findUnique({
      where: { strategyId_version: { strategyId: strategy.id, version: setup.strategyVersion } },
    });
    if (existing) return existing;
    const params = { emaFast: 9, emaSlow: 21, atrPeriod: 14, stopAtrMult: 1.5, targetAtrMult: 3 };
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
      const direction =
        setup.direction === TradeDirection.LONG ? TradeDirection.LONG : TradeDirection.SHORT;
      const instrument = await this.prisma.instrument.upsert({
        where: { exchange_symbol: { exchange: Exchange.NSE, symbol: setup.symbol } },
        update: { name: setup.name, sector: setup.sector },
        create: {
          exchange: Exchange.NSE,
          symbol: setup.symbol,
          name: setup.name,
          segment: "INDEX_OPTION",
          sector: setup.sector,
        },
      });
      const dup = await this.prisma.prediction.findFirst({
        where: {
          instrumentId: instrument.id,
          direction,
          status: { in: [PredictionStatus.PUBLISHED, PredictionStatus.TRIGGERED] },
        },
      });
      if (dup) {
        skipped += 1;
        continue;
      }

      const strategyVersion = await this.ensureStrategyVersion(setup);
      const checksum = createHash("sha256").update(JSON.stringify(setup)).digest("hex");
      const snapshot = await this.prisma.dataSnapshot.create({
        data: {
          instrumentId: instrument.id,
          sourceId: DataSourceId.YAHOO_DELAYED_B76,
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
          direction,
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
          confidenceMethodology: `EMA_RSI_ATR_STRUCTURE (${setup.confidence})`,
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

  refreshActivePredictions() {
    return refreshActivePredictionPrices(this.prisma);
  }

  async updateExactLtp(
    id: string,
    input: { readonly ltp: number; readonly setAsEntry?: boolean },
  ): Promise<PredictionListItem> {
    await applyExactLtpUpdate(this.prisma, id, input);
    return this.findById(id);
  }

  async computePerformanceSummary(): Promise<PerformanceSummaryResponse> {
    const [preds, trades] = await Promise.all([
      this.prisma.prediction.findMany({ select: { status: true } }),
      this.prisma.simulatedTrade.findMany({
        where: { outcome: { not: TradeOutcome.OPEN } },
        orderBy: { closedAt: "asc" },
      }),
    ]);
    return computePerformanceRollup(preds, trades);
  }
}
