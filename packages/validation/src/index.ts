/**
 * @file packages/validation/src/index.ts
 * @description Shared Zod validation schemas for QuantAI API payloads and versioned config updates.
 */

import { z } from "zod";
import { CallHorizon, ConfigNamespace, TradeDirection } from "@quant-ai/shared-types";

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

export type CreateConfigVersionInput = z.infer<typeof createConfigVersionSchema>;
export type RollbackConfigInput = z.infer<typeof rollbackConfigSchema>;
export type PublishPredictionInput = z.infer<typeof publishPredictionSchema>;
export type UpdateFeatureFlagInput = z.infer<typeof updateFeatureFlagSchema>;
export type AssistantStreamRequestInput = z.infer<typeof assistantStreamRequestSchema>;
export type OptionGreeksRequestInput = z.infer<typeof optionGreeksRequestSchema>;
