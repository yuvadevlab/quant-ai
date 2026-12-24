/**
 * @file apps/web/src/features/stock-research/components/ResearchCoverageCard.tsx
 * @description Displays watchlist research coverage without inventing unavailable quote data.
 */

import { DataFreshness, QuantBadgeVariant, type WatchlistItemDto } from "@quant-ai/shared-types";
import { QuantBadge, QuantCard, Text } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

const COPY = UI_COPY.research;

function formatPrice(value: number | null): string {
  return value === null || !Number.isFinite(value)
    ? COPY.unavailable
    : value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export interface ResearchCoverageCardProps {
  readonly item: WatchlistItemDto | null;
}

/** Renders saved-symbol context and the server-reported data freshness. */
export function ResearchCoverageCard({ item }: ResearchCoverageCardProps) {
  return (
    <QuantCard
      label={item?.company ?? COPY.detailTitle}
      meta={item?.symbol ?? COPY.detailDescription}
      badge={
        <QuantBadge variant={QuantBadgeVariant.DEFAULT}>
          {UI_COPY.freshness[item?.freshness ?? DataFreshness.UNAVAILABLE]}
        </QuantBadge>
      }
    >
      <div className="qa-research-details">
        <div>
          <span className="qa-card-label">{COPY.coverageLabel}</span>
          <strong>{item?.coverageStatus ?? COPY.coverageUnavailable}</strong>
        </div>
        <div>
          <span className="qa-card-label">{COPY.priceLabel}</span>
          <strong>{formatPrice(item?.price ?? null)}</strong>
        </div>
        <div>
          <span className="qa-card-label">{COPY.changeLabel}</span>
          <strong>
            {item?.changePct === null || item?.changePct === undefined
              ? COPY.unavailable
              : `${item.changePct >= 0 ? "+" : ""}${item.changePct.toFixed(2)}%`}
          </strong>
        </div>
        <div>
          <span className="qa-card-label">{COPY.signalLabel}</span>
          <strong>{item?.signal ?? COPY.unavailable}</strong>
        </div>
      </div>
      <Text variant="body-sm" color="muted">
        {COPY.detailDescription}
      </Text>
    </QuantCard>
  );
}
