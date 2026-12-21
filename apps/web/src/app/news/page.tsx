/**
 * @file apps/web/src/app/news/page.tsx
 * @description News Intelligence route entry.
 */

import { ModuleUnavailablePage } from "@/features/shared/ModuleUnavailablePage";
import { UI_COPY } from "@/lib/ui-copy";

export default function NewsPage() {
  return <ModuleUnavailablePage {...UI_COPY.modules.news} />;
}
