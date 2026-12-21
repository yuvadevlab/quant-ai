/**
 * @file apps/web/src/features/strategy-lab/components/StrategyLabPage.tsx
 * @description Strategy Lab feature view hosting the backtest engine runner.
 */

import { QuantPageHeader } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { StrategyLabRunner } from "./StrategyLabRunner";

export function StrategyLabPage() {
  const copy = UI_COPY.modules.strategyLab;
  return (
    <>
      <QuantPageHeader title={copy.title} subtitle={copy.subtitle} />
      <StrategyLabRunner />
    </>
  );
}
