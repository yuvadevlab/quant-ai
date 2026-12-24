/**
 * @file apps/web/src/lib/ui-copy/marketing.ts
 * @description Combines centralized copy for QuantAI's public marketing pages.
 */

import { MARKETING_HOME_COPY } from "./marketing-home";
import { MARKETING_PAGES_COPY } from "./marketing-pages";

export const MARKETING_UI_COPY = {
  ...MARKETING_HOME_COPY,
  ...MARKETING_PAGES_COPY,
} as const;
