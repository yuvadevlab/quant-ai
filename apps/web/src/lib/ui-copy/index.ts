/**
 * @file apps/web/src/lib/ui-copy/index.ts
 * @description Centralized UI copy catalog barrel for QuantAI web workstation.
 */

import { CORE_UI_COPY } from "./core";
import { MARKETING_UI_COPY } from "./marketing";
import { MODULES_UI_COPY } from "./modules";
import { PREDICTIONS_UI_COPY } from "./predictions";

export const UI_COPY = {
  ...CORE_UI_COPY,
  ...PREDICTIONS_UI_COPY,
  ...MODULES_UI_COPY,
  marketing: MARKETING_UI_COPY,
} as const;
