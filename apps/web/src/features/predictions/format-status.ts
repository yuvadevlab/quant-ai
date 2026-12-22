/**
 * @file apps/web/src/features/predictions/format-status.ts
 * @description Centralized human-readable labels and semantic badge colors for prediction statuses.
 */

import { PredictionStatus, QuantBadgeVariant } from "@quant-ai/shared-types";

export const PREDICTION_STATUS_LABEL: Record<PredictionStatus, string> = {
  [PredictionStatus.PUBLISHED]: "Published",
  [PredictionStatus.TRIGGERED]: "Triggered",
  [PredictionStatus.TARGET_HIT]: "Target Hit",
  [PredictionStatus.STOP_HIT]: "Stop Hit",
  [PredictionStatus.EXPIRED]: "Expired",
  [PredictionStatus.INVALIDATED]: "Invalidated",
};

export const PREDICTION_STATUS_VARIANT: Record<PredictionStatus, QuantBadgeVariant> = {
  [PredictionStatus.PUBLISHED]: QuantBadgeVariant.INFO,
  [PredictionStatus.TRIGGERED]: QuantBadgeVariant.WARNING,
  [PredictionStatus.TARGET_HIT]: QuantBadgeVariant.SUCCESS,
  [PredictionStatus.STOP_HIT]: QuantBadgeVariant.DANGER,
  [PredictionStatus.EXPIRED]: QuantBadgeVariant.DEFAULT,
  [PredictionStatus.INVALIDATED]: QuantBadgeVariant.DEFAULT,
};

export function formatPredictionStatus(status: string): string {
  return (
    PREDICTION_STATUS_LABEL[status as PredictionStatus] ??
    status
      .toLowerCase()
      .split("_")
      .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ""))
      .join(" ")
  );
}

export function getPredictionStatusVariant(status: string): QuantBadgeVariant {
  return PREDICTION_STATUS_VARIANT[status as PredictionStatus] ?? QuantBadgeVariant.DEFAULT;
}
