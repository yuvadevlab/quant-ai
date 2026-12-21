"use client";

/**
 * @file apps/web/src/features/overview/components/OverviewPage.tsx
 * @description Live Analysis view combining market pulse, real freshness status, and news resources.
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
import { useLiveStatus } from "@/lib/use-live-status";

export function OverviewPage() {
  const copy = UI_COPY.liveAnalysis;
  const live = useLiveStatus();

  const statusBadge = !live.apiReachable
    ? UI_COPY.liveStatus.apiOffline
    : live.freshness === DataFreshness.UNAVAILABLE
      ? UI_COPY.liveStatus.providerNotConnected
      : UI_COPY.freshness[live.freshness];

  const showNotice = live.loading || !live.apiReachable || live.freshness === DataFreshness.UNAVAILABLE;

  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={LIVE_ANALYSIS_GUIDE} />}
      />

      {showNotice ? (
        <QuantNotice
          message={copy.providerNotice}
          trailing={
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {statusBadge}
            </QuantBadge>
          }
        />
      ) : null}

      <section>
        <h2 className="qa-section-title">{copy.indicesHeading}</h2>
        <QuantCardGrid>
          {CORE_INDICES.map((index) => {
            const liveIndex = live.indices.find(
              (item) => item.symbol === index.symbol,
            );
            const value =
              liveIndex?.lastPrice !== null && liveIndex?.lastPrice !== undefined
                ? liveIndex.lastPrice.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })
                : copy.emptyValue;
            const meta =
              liveIndex?.changePct !== null && liveIndex?.changePct !== undefined
                ? `${liveIndex.changePct >= 0 ? "+" : ""}${liveIndex.changePct.toFixed(2)}%`
                : statusBadge;
            return (
              <QuantCard
                key={index.symbol}
                label={index.name}
                value={value}
                meta={meta}
              />
            );
          })}
        </QuantCardGrid>
      </section>

      <section className="qa-stack">
        <h2 className="qa-section-title">{copy.newsHeading}</h2>
        <QuantEmptyState
          title={copy.newsEmptyTitle}
          description={copy.newsEmptyDescription}
          action={
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {live.apiReachable && live.newsCount > 0
                ? `${live.newsCount}`
                : statusBadge}
            </QuantBadge>
          }
        />
      </section>
    </>
  );
}
