/**
 * @file apps/web/src/features/options/components/OptionsPage.tsx
 * @description Options Intelligence feature view combining the Black-76 calculator and chain status.
 */

import { DataFreshness, QuantBadgeVariant } from "@quant-ai/shared-types";
import { QuantBadge, QuantEmptyState, QuantPageHeader } from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { OPTIONS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { EstimatedOptionChain } from "./EstimatedOptionChain";
import { OptionsGreeksCalculator } from "./OptionsGreeksCalculator";

export function OptionsPage() {
  const copy = UI_COPY.modules.options;
  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={OPTIONS_GUIDE} />}
      />
      <EstimatedOptionChain />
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
