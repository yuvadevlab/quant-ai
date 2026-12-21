/**
 * @file apps/web/src/features/overview/components/OverviewPage.tsx
 * @description Live Analysis view combining market pulse, freshness status, and news resources.
 */

import {
  CORE_INDICES,
  DataFreshness,
  QuantBadgeVariant,
} from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantCard,
  QuantCardGrid,
  QuantEmptyState,
  QuantNotice,
  QuantPageHeader,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { LIVE_ANALYSIS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";

export function OverviewPage() {
  const copy = UI_COPY.liveAnalysis;
  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={LIVE_ANALYSIS_GUIDE} />}
      />

      <QuantNotice
        message={copy.providerNotice}
        trailing={
          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
            {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
          </QuantBadge>
        }
      />

      <section>
        <h2 className="qa-section-title">{copy.indicesHeading}</h2>
        <QuantCardGrid>
          {CORE_INDICES.map((index) => (
            <QuantCard
              key={index.symbol}
              label={index.name}
              value={copy.emptyValue}
              meta={UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
            />
          ))}
        </QuantCardGrid>
      </section>

      <section className="qa-stack">
        <h2 className="qa-section-title">{copy.newsHeading}</h2>
        <QuantEmptyState
          title={copy.newsEmptyTitle}
          description={copy.newsEmptyDescription}
          action={
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
            </QuantBadge>
          }
        />
      </section>
    </>
  );
}
