/**
 * @file apps/web/src/app/intelligence/page.tsx
 * @description Market Intelligence route entry.
 */

import { ModuleUnavailablePage } from "@/features/shared/ModuleUnavailablePage";
import { UI_COPY } from "@/lib/ui-copy";

export default function IntelligencePage() {
  return <ModuleUnavailablePage {...UI_COPY.modules.intelligence} />;
}
