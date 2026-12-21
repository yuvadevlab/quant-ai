/**
 * @file apps/web/src/app/options/page.tsx
 * @description Options Intelligence route entry.
 */

import { ModuleUnavailablePage } from "@/features/shared/ModuleUnavailablePage";
import { UI_COPY } from "@/lib/ui-copy";

export default function OptionsPage() {
  return <ModuleUnavailablePage {...UI_COPY.modules.options} />;
}
