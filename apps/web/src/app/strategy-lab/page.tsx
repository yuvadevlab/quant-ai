/**
 * @file apps/web/src/app/strategy-lab/page.tsx
 * @description Strategy Lab route entry.
 */

import { ModuleUnavailablePage } from "@/features/shared/ModuleUnavailablePage";
import { UI_COPY } from "@/lib/ui-copy";

export default function StrategyLabPage() {
  return <ModuleUnavailablePage {...UI_COPY.modules.strategyLab} />;
}
