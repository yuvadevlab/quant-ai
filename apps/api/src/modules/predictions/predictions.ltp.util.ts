/**
 * @file apps/api/src/modules/predictions/predictions.ltp.util.ts
 * @description Helpers for manual exact-LTP overrides and active option price refreshes.
 */

import { createHash } from "node:crypto";
import { NotFoundException } from "@nestjs/common";
import {
  DataFreshness,
  PredictionEventType,
  PredictionStatus,
  TradeDirection,
  TradeOutcome,
} from "@quant-ai/database";
import { DataSourceId } from "@quant-ai/shared-types";
import type { PrismaService } from "../../common/prisma.service";
import { fetchEstimatedOptionPrices } from "./predictions.engine-client";
import { evaluatePriceTracking } from "./predictions.tracking.util";

export async function refreshActivePredictionPrices(
  prisma: PrismaService,
): Promise<{ updated: number }> {
  const active = await prisma.prediction.findMany({
    where: { status: { in: [PredictionStatus.PUBLISHED, PredictionStatus.TRIGGERED] } },
    include: { instrument: true, simulatedTrade: true, dataSnapshot: true },
  });
  const estimatedRows = active.filter(
    (p) => p.dataSnapshot.sourceId !== DataSourceId.MANUAL_EXACT_LTP,
  );
  if (estimatedRows.length === 0) return { updated: 0 };

  const estimates = await fetchEstimatedOptionPrices(
    estimatedRows.map((p) => ({
      symbol: p.instrument.symbol,
      expiry: /\((\d{4}-\d{2}-\d{2})\)/.exec(p.instrument.name)?.[1] ?? "",
    })),
  );
  const now = new Date();
  let updated = 0;

  for (const pred of estimatedRows) {
    const est = estimates[pred.instrument.symbol];
    if (!est || !Number.isFinite(est.price) || est.price <= 0) {
      await prisma.prediction.update({
        where: { id: pred.id },
        data: { lastTrackedAt: now },
      });
      continue;
    }
    const ev = evaluatePriceTracking({
      direction: pred.direction,
      status: pred.status,
      suggestedEntry: Number(pred.suggestedEntry),
      stopLoss: Number(pred.stopLoss),
      targetsJson: pred.targetsJson,
      maxFavorablePct: pred.maxFavorablePct !== null ? Number(pred.maxFavorablePct) : null,
      maxAdversePct: pred.maxAdversePct !== null ? Number(pred.maxAdversePct) : null,
      nextPrice: est.price,
      triggerMinMovePct: 0.5,
      horizon: pred.horizon,
      publishedAt: pred.publishedAt,
      now,
    });
    await prisma.prediction.update({
      where: { id: pred.id },
      data: {
        currentPrice: ev.ltp,
        moveFromEntryPct: ev.moveFromEntryPct,
        maxFavorablePct: ev.maxFavorablePct,
        maxAdversePct: ev.maxAdversePct,
        lastTrackedAt: now,
        status: ev.nextStatus,
        ...(ev.statusEvent
          ? {
              events: {
                create: {
                  eventType: ev.statusEvent,
                  price: ev.ltp,
                  payloadJson: { source: DataSourceId.YAHOO_DELAYED_B76_REPRICE, ...est },
                },
              },
            }
          : {}),
      },
    });
    if (pred.simulatedTrade) {
      await prisma.simulatedTrade.update({
        where: { predictionId: pred.id },
        data: {
          outcome: ev.outcome,
          grossPnlPct: ev.moveFromEntryPct,
          netR: ev.netR,
          exitPrice: ev.isClosed ? ev.ltp : null,
          closedAt: ev.isClosed ? now : null,
        },
      });
    }
    updated += 1;
  }
  return { updated };
}

export async function applyExactLtpUpdate(
  prisma: PrismaService,
  id: string,
  input: { readonly ltp: number; readonly setAsEntry?: boolean },
): Promise<void> {
  const pred = await prisma.prediction.findUnique({
    where: { id },
    include: { instrument: true, simulatedTrade: true },
  });
  if (!pred) throw new NotFoundException(`Prediction not found: ${id}`);

  const ltp = Number(input.ltp.toFixed(2));
  const now = new Date();
  const isLong = pred.direction === TradeDirection.LONG;

  if (input.setAsEntry) {
    const sl = Number((isLong ? ltp * 0.8 : ltp * 1.2).toFixed(2));
    const t1 = Number((isLong ? ltp * 1.3 : ltp * 0.7).toFixed(2));
    const t2 = Number((isLong ? ltp * 1.55 : ltp * 0.45).toFixed(2));
    const payload = {
      ltp,
      setAsEntry: true,
      previousEntry: Number(pred.suggestedEntry),
      source: DataSourceId.MANUAL_EXACT_LTP,
    };
    const snapshot = await prisma.dataSnapshot.create({
      data: {
        instrumentId: pred.instrumentId,
        sourceId: DataSourceId.MANUAL_EXACT_LTP,
        freshness: DataFreshness.LIVE,
        sourceTs: now,
        providerTs: now,
        payloadJson: payload,
        checksum: createHash("sha256").update(JSON.stringify(payload)).digest("hex"),
      },
    });
    await prisma.prediction.update({
      where: { id },
      data: {
        dataSnapshotId: snapshot.id,
        suggestedEntry: ltp,
        entryCondition: `Enter ${pred.direction} near ${ltp}`,
        stopLoss: sl,
        targetsJson: [t1, t2],
        riskReward: Number((Math.abs(t1 - ltp) / Math.max(Math.abs(ltp - sl), 0.01)).toFixed(2)),
        invalidationConditions: `Close beyond stop-loss ${sl} invalidates the setup.`,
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
      await prisma.simulatedTrade.update({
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
    return;
  }

  const ev = evaluatePriceTracking({
    direction: pred.direction,
    status: pred.status,
    suggestedEntry: Number(pred.suggestedEntry),
    stopLoss: Number(pred.stopLoss),
    targetsJson: pred.targetsJson,
    maxFavorablePct: pred.maxFavorablePct !== null ? Number(pred.maxFavorablePct) : null,
    maxAdversePct: pred.maxAdversePct !== null ? Number(pred.maxAdversePct) : null,
    nextPrice: ltp,
  });
  const events = [
    {
      eventType: PredictionEventType.PRICE_UPDATED,
      price: ev.ltp,
      payloadJson: { source: DataSourceId.MANUAL_EXACT_LTP, moveFromEntryPct: ev.moveFromEntryPct },
    },
    ...(ev.statusEvent
      ? [
          {
            eventType: ev.statusEvent,
            price: ev.ltp,
            payloadJson: {
              source: DataSourceId.MANUAL_EXACT_LTP,
              moveFromEntryPct: ev.moveFromEntryPct,
            },
          },
        ]
      : []),
  ];
  await prisma.prediction.update({
    where: { id },
    data: {
      currentPrice: ev.ltp,
      moveFromEntryPct: ev.moveFromEntryPct,
      maxFavorablePct: ev.maxFavorablePct,
      maxAdversePct: ev.maxAdversePct,
      lastTrackedAt: now,
      status: ev.nextStatus,
      events: { create: events },
    },
  });
  if (pred.simulatedTrade) {
    await prisma.simulatedTrade.update({
      where: { predictionId: id },
      data: {
        outcome: ev.outcome,
        grossPnlPct: ev.moveFromEntryPct,
        netR: ev.netR,
        exitPrice: ev.isClosed ? ev.ltp : null,
        closedAt: ev.isClosed ? now : null,
      },
    });
  }
}
