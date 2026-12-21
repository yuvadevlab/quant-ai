/**
 * @file apps/web/src/app/assistant/page.tsx
 * @description AI Research Assistant route entry.
 */

import { ModuleUnavailablePage } from "@/features/shared/ModuleUnavailablePage";
import { UI_COPY } from "@/lib/ui-copy";

export default function AssistantPage() {
  return <ModuleUnavailablePage {...UI_COPY.modules.assistant} />;
}
