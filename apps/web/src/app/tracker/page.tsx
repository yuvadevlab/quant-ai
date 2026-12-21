/**
 * @file apps/web/src/app/tracker/page.tsx
 * @description Prediction Tracker route entry.
 */

import { ModuleUnavailablePage } from "@/features/shared/ModuleUnavailablePage";
import { UI_COPY } from "@/lib/ui-copy";

export default function TrackerPage() {
  return <ModuleUnavailablePage {...UI_COPY.modules.tracker} />;
}
