/**
 * @file apps/web/src/lib/page-guides/types.ts
 * @description Shared types and labels for page guide modals.
 */

import type { QuantGuideItem } from "@quant-ai/ui";

export interface PageGuideContent {
  readonly title: string;
  readonly description: string;
  readonly items: readonly QuantGuideItem[];
}

export const GUIDE_CHROME_COPY = {
  buttonLabel: "Guide",
  closeLabel: "Close guide",
  examplePrefix: "Example:",
  footer:
    "Educational reference only. QuantAI is for personal market research and paper-tracking — not financial advice.",
} as const;
