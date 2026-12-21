/**
 * @file apps/web/src/features/shared/ModuleUnavailablePage.tsx
 * @description Reusable unavailable-state view for modules awaiting live data feeds.
 */

import { DataFreshness, QuantBadgeVariant } from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantEmptyState,
  QuantPageHeader,
} from "@quant-ai/ui";
import type { PageGuideContent } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { PageGuideButton } from "./PageGuideButton";

export interface ModuleUnavailablePageProps {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
  guide?: PageGuideContent;
}

export function ModuleUnavailablePage({
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
  guide,
}: ModuleUnavailablePageProps) {
  return (
    <>
      <QuantPageHeader
        title={title}
        subtitle={subtitle}
        action={guide ? <PageGuideButton guide={guide} /> : undefined}
      />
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
