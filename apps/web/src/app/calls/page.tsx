/**
 * @file apps/web/src/app/calls/page.tsx
 * @description Trading Calls route entry.
 */

import { ModuleUnavailablePage } from "@/features/shared/ModuleUnavailablePage";
import { UI_COPY } from "@/lib/ui-copy";

export default function CallsPage() {
  return <ModuleUnavailablePage {...UI_COPY.modules.calls} />;
}
