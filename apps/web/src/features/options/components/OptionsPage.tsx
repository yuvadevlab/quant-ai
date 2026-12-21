/**
 * @file apps/web/src/features/options/components/OptionsPage.tsx
 * @description Options Intelligence feature view combining the Black-76 calculator and chain status.
 */

import { DataFreshness } from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantBadgeVariant,
  QuantEmptyState,
  QuantPageHeader,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { OptionsGreeksCalculator } from "./OptionsGreeksCalculator";

export function OptionsPage() {
  const copy = UI_COPY.modules.options;
  return (
    <>
      <QuantPageHeader title={copy.title} subtitle={copy.subtitle} />
      <OptionsGreeksCalculator />
      <QuantEmptyState
        title={copy.emptyTitle}
        description={copy.emptyDescription}
        action={
          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
            {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
          </QuantBadge>
        }
      />
    </>
  );
}
