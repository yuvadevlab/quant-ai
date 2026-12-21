/**
 * @file apps/web/src/app/performance/page.tsx
 * @description Performance Analytics route entry.
 */

import { ModuleUnavailablePage } from "@/features/shared/ModuleUnavailablePage";
import { UI_COPY } from "@/lib/ui-copy";

export default function PerformancePage() {
  return <ModuleUnavailablePage {...UI_COPY.modules.performance} />;
}
