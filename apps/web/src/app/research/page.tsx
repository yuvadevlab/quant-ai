/**
 * @file apps/web/src/app/research/page.tsx
 * @description Stock Research route entry.
 */

import { ModuleUnavailablePage } from "@/features/shared/ModuleUnavailablePage";
import { UI_COPY } from "@/lib/ui-copy";

export default function ResearchPage() {
  return <ModuleUnavailablePage {...UI_COPY.modules.research} />;
}
