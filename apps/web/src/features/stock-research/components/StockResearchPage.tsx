"use client";

/**
 * @file apps/web/src/features/stock-research/components/StockResearchPage.tsx
 * @description Stock discovery and user watchlist workspace.
 */

import { useState } from "react";
import { QuantCard, QuantEmptyState, QuantInput, QuantPageHeader } from "@quant-ai/ui";

export function StockResearchPage() {
  const [query, setQuery] = useState("");

  return (
    <>
      <QuantPageHeader
        eyebrow="Company discovery"
        title="Stock research"
        subtitle="Find a company in your watchlist and review the signals shaping its current setup."
      />

      <div className="qa-split-7-5">
        <div className="qa-stack">
          <QuantInput
            aria-label="Search symbol or company"
            placeholder="Search symbol or company (e.g. HDFCBANK, TCS)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <QuantEmptyState
            title={query ? `No results for "${query}"` : "Watchlist is empty"}
            description="Connect the research watchlist endpoint (/api/v1/research) to search NSE/BSE equities and save personal watchlists."
          />
        </div>

        <QuantCard
          label="Company context"
          meta="Select a symbol from your watchlist to inspect technical structure, relative strength, and linked news items."
        />
      </div>
    </>
  );
}
