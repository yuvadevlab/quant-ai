/**
 * @file packages/validation/src/index.ts
 * @description Shared Zod validation schemas for QuantAI API payloads and versioned config updates.
 */

import { z } from "zod";
import {
  CallHorizon,
  ConfigNamespace,
  ReliabilityTier,
  SourcePermission,
  SourceType,
  TradeDirection,
} from "@quant-ai/shared-types";

/** Schema for creating a new immutable configuration version. */
export const createConfigVersionSchema = z.object({
  namespace: z.nativeEnum(ConfigNamespace),
  payload: z.record(z.unknown()),
  reason: z.string().min(3).max(500),
  effectiveFrom: z.string().datetime().optional(),
});

/** Schema for rolling back a configuration namespace to a previous version ID. */
export const rollbackConfigSchema = z.object({
  targetVersionId: z.string().uuid(),
  reason: z.string().min(3).max(500),
});

/** Schema for publishing an immutable trading call prediction. */
export const publishPredictionSchema = z.object({
  symbol: z.string().min(1).max(32),
  direction: z.nativeEnum(TradeDirection),
  horizon: z.nativeEnum(CallHorizon),
  strategyVersionId: z.string().min(1),
  configVersionId: z.string().min(1),
  dataSnapshotId: z.string().min(1),
  entryCondition: z.string().min(3).max(500),
  suggestedEntry: z.number().positive(),
  stopLoss: z.number().positive(),
  targets: z.array(z.number().positive()).min(1).max(4),
  invalidationConditions: z.string().min(3).max(500),
  reasoning: z.string().min(10).max(2000),
  confidenceMethodology: z.string().min(3).max(200),
});

/** Schema for toggling a feature flag. */
export const updateFeatureFlagSchema = z.object({
  enabled: z.boolean(),
  reason: z.string().min(3).max(300),
});

/** Schema for validating AI assistant chat message requests. */
export const assistantStreamRequestSchema = z.object({
  prompt: z.string().min(1).max(4000),
  threadId: z.string().optional(),
});

export const optionGreeksRequestSchema = z.object({
  forward: z.number().positive(),
  strike: z.number().positive(),
  daysToExpiry: z.number().positive().max(1825),
  riskFreeRate: z.number().min(0).max(0.5).default(0.065),
  sigma: z.number().positive().max(5).optional(),
  marketPrice: z.number().positive().optional(),
  side: z.enum(["CE", "PE"]),
});

export const backtestBarSchema = z.object({
  ts: z.string().min(1),
  open: z.number().positive(),
  high: z.number().positive(),
  low: z.number().positive(),
  close: z.number().positive(),
});

export const backtestSignalSchema = z.object({
  signalIndex: z.number().int().min(0),
  side: z.enum(["LONG", "SHORT"]),
  stopLoss: z.number().positive(),
  target: z.number().positive(),
  maxHoldBars: z.number().int().min(1).max(500).default(20),
});

export const backtestRequestSchema = z.object({
  bars: z.array(backtestBarSchema).min(2),
  signals: z.array(backtestSignalSchema).min(1),
  mode: z.enum(["INTRADAY", "DELIVERY"]).default("INTRADAY"),
  notionalInr: z.number().positive().default(100_000),
});

export const mcpJsonRpcRequestSchema = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.union([z.string(), z.number(), z.null()]).optional(),
  method: z.string().min(1),
  params: z.record(z.unknown()).optional(),
});

export const createSourceSchema = z.object({
  name: z.string().min(2).max(120),
  url: z.string().url().startsWith("https://"),
  type: z.nativeEnum(SourceType),
  permission: z.nativeEnum(SourcePermission).default(SourcePermission.ALLOWED),
  reliability: z.nativeEnum(ReliabilityTier).default(ReliabilityTier.RESEARCH),
  refreshMinutes: z.number().int().min(5).max(1440).default(30),
  enabled: z.boolean().default(true),
  notes: z.string().max(400).optional(),
});

export const updateSourceSchema = createSourceSchema.partial();

export const triggerCrawlSchema = z.object({
  sourceIds: z.array(z.string().min(1)).optional(),
});

/** Schema for recording an exact observed option-contract LTP on a prediction. */
export const updatePredictionLtpSchema = z.object({
  ltp: z.number().positive(),
  setAsEntry: z.boolean().default(false),
});

/** Schema for adding a symbol to the authenticated user's research watchlist. */
export const createWatchlistItemSchema = z.object({
  symbol: z
    .string()
    .trim()
    .toUpperCase()
    .min(1)
    .max(32)
    .regex(/^[A-Z0-9&._-]+$/),
  company: z.string().trim().min(1).max(120),
});

export type CreateWatchlistItemInput = z.infer<typeof createWatchlistItemSchema>;

export type CreateConfigVersionInput = z.infer<typeof createConfigVersionSchema>;
export type RollbackConfigInput = z.infer<typeof rollbackConfigSchema>;
export type PublishPredictionInput = z.infer<typeof publishPredictionSchema>;
export type UpdateFeatureFlagInput = z.infer<typeof updateFeatureFlagSchema>;
export type AssistantStreamRequestInput = z.infer<typeof assistantStreamRequestSchema>;
export type OptionGreeksRequestInput = z.infer<typeof optionGreeksRequestSchema>;
export type BacktestRequestInput = z.infer<typeof backtestRequestSchema>;
export type McpJsonRpcRequestInput = z.infer<typeof mcpJsonRpcRequestSchema>;
export type CreateSourceInput = z.infer<typeof createSourceSchema>;
export type UpdateSourceInput = z.infer<typeof updateSourceSchema>;
export type TriggerCrawlInput = z.infer<typeof triggerCrawlSchema>;
export type UpdatePredictionLtpInput = z.infer<typeof updatePredictionLtpSchema>;
