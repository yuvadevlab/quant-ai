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
  buttonLabel: "Page guide",
  closeLabel: "Close guide",
  detailPrefix: "For deeper detail:",
  examplePrefix: "Example:",
  footer:
    "Educational reference only—not investment advice or an instruction to trade. Examples are illustrative; verify current data and contract details.",
} as const;
