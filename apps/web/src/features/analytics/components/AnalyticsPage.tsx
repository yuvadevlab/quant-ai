/**
 * @file apps/web/src/features/analytics/components/AnalyticsPage.tsx
 * @description Analytics & accuracy view separating opportunity-level and trade-level metrics.
 */

import { DataFreshness, QuantBadgeVariant } from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantCard,
  QuantCardGrid,
  QuantEmptyState,
  QuantPageHeader,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { ANALYTICS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";

export function AnalyticsPage() {
  const copy = UI_COPY.analytics;
  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={ANALYTICS_GUIDE} />}
      />

      <section>
        <h2 className="qa-section-title">{copy.opportunityHeading}</h2>
        <QuantCardGrid>
          <QuantCard
            label={copy.cards.totalPublished}
            value={copy.emptyValue}
          />
          <QuantCard label={copy.cards.triggered} value={copy.emptyValue} />
          <QuantCard
            label={copy.cards.missedEntryRate}
            value={copy.emptyValue}
          />
        </QuantCardGrid>
      </section>

      <section>
        <h2 className="qa-section-title">{copy.tradeHeading}</h2>
        <QuantCardGrid>
          <QuantCard label={copy.cards.winRate} value={copy.emptyValue} />
          <QuantCard label={copy.cards.closedTrades} value={copy.emptyValue} />
          <QuantCard label={copy.cards.avgR} value={copy.emptyValue} />
          <QuantCard label={copy.cards.profitFactor} value={copy.emptyValue} />
          <QuantCard label={copy.cards.maxDrawdownR} value={copy.emptyValue} />
        </QuantCardGrid>
      </section>

      <QuantEmptyState
        title={copy.emptyTitle}
        description={copy.emptyDescription}
        action={
          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
            {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
          </QuantBadge>
        }
      />
    </>
  );
}
