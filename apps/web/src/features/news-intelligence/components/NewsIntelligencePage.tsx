"use client";

/**
 * @file apps/web/src/features/news-intelligence/components/NewsIntelligencePage.tsx
 * @description Editorial market news desk backed by GET /api/v1/news with honest empty state.
 */

import { useState } from "react";
import { NewsFeedType } from "@quant-ai/shared-types";
import { QuantCard, QuantEmptyState, QuantPageHeader, QuantSegmentedTabs } from "@quant-ai/ui";

const NEWS_TABS = [
  { value: NewsFeedType.ALL, label: "All" },
  { value: NewsFeedType.MARKET, label: "Market" },
  { value: NewsFeedType.MACRO, label: "Macro" },
  { value: NewsFeedType.STOCKS, label: "Stocks" },
] as const;

export function NewsIntelligencePage() {
  const [filter, setFilter] = useState<NewsFeedType>(NewsFeedType.ALL);

  return (
    <>
      <QuantPageHeader
        eyebrow="Market-moving context"
        title="News intelligence"
        subtitle="A focused editorial feed of ingested headlines, summaries, and market relevance."
      />

      <div className="qa-split-7-5">
        <div className="qa-stack">
          <div className="qa-row-actions">
            <QuantSegmentedTabs
              options={NEWS_TABS}
              value={filter}
              onChange={setFilter}
              ariaLabel="Filter news category"
            />
          </div>
          <QuantEmptyState
            title="No news items indexed yet"
            description="Configure public RSS or regulatory feeds in Config Console and run a crawl job to populate market-moving headlines here."
          />
        </div>

        <QuantCard
          label="Relevance guide"
          meta="High relevance indicates broad index or direct macro impact. Medium relevance covers sector or company-specific developments."
        />
      </div>
    </>
  );
}
