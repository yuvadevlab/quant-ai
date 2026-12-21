/**
 * @file apps/web/src/features/shared/ModuleUnavailablePage.tsx
 * @description Reusable unavailable-state view for modules awaiting live data feeds.
 */

import { DataFreshness } from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantBadgeVariant,
  QuantEmptyState,
  QuantPageHeader,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export interface ModuleUnavailablePageProps {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
}

export function ModuleUnavailablePage({
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
}: ModuleUnavailablePageProps) {
  return (
    <>
      <QuantPageHeader title={title} subtitle={subtitle} />
      <QuantEmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={
          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
            {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
          </QuantBadge>
        }
      />
    </>
  );
}
