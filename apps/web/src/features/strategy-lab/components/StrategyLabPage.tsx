/**
 * @file apps/web/src/features/strategy-lab/components/StrategyLabPage.tsx
 * @description Strategy Lab feature view hosting the backtest engine runner.
 */

import { QuantPageHeader } from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { STRATEGY_LAB_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { StrategyCatalog } from "./StrategyCatalog";
import { StrategyLabRunner } from "./StrategyLabRunner";

export function StrategyLabPage() {
  const copy = UI_COPY.modules.strategyLab;
  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={STRATEGY_LAB_GUIDE} />}
      />
      <StrategyCatalog />
      <StrategyLabRunner />
    </>
  );
}
