"use client";

/**
 * @file apps/web/src/features/overview/components/IndexChartCardHeader.tsx
 * @description Header bar for IndexChartCard showing index name/spot badge, view toggle, external TradingView link, and index switcher.
 */

import { ExternalLink } from "lucide-react";
import { ChartViewMode, QuantBadgeVariant } from "@quant-ai/shared-types";
import { Heading, QuantBadge, QuantButton } from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { formatChartNum } from "./index-chart.geometry";

export interface TrackedIndexItem {
  readonly symbol: string;
  readonly name: string;
}

export interface IndexChartCardHeaderProps {
  readonly symbol: string;
  readonly activeIndexName: string;
  readonly latestClose: number | null | undefined;
  readonly lockSymbol: boolean;
  readonly viewMode: ChartViewMode;
  readonly tradingViewUrl: string;
  readonly indices: readonly TrackedIndexItem[];
  readonly onViewModeChange: (mode: ChartViewMode) => void;
  readonly onSymbolChange: (symbol: string) => void;
}

export function IndexChartCardHeader({
  symbol,
  activeIndexName,
  latestClose,
  lockSymbol,
  viewMode,
  tradingViewUrl,
  indices,
  onViewModeChange,
  onSymbolChange,
}: IndexChartCardHeaderProps) {
  const copy = UI_COPY.liveAnalysis;

  return (
    <div className="qa-account-head">
      <div className="qa-row-actions">
        <Heading as="h2" className="qa-section-title">
          {lockSymbol ? `${activeIndexName} · ${copy.chartHeading}` : copy.chartHeading}
        </Heading>
        {lockSymbol ? (
          <QuantBadge variant={QuantBadgeVariant.ACCENT}>
            {symbol}
            {latestClose !== null && latestClose !== undefined
              ? ` · ${formatChartNum(latestClose)}`
              : ""}
          </QuantBadge>
        ) : null}
      </div>
      <div className="qa-row-actions">
        <QuantButton
          size="sm"
          variant={viewMode === ChartViewMode.NATIVE ? "default" : "outline"}
          onClick={() => onViewModeChange(ChartViewMode.NATIVE)}
        >
          {copy.chartModeNative}
        </QuantButton>
        <QuantButton
          size="sm"
          variant={viewMode === ChartViewMode.CANDLES ? "default" : "outline"}
          onClick={() => onViewModeChange(ChartViewMode.CANDLES)}
        >
          {copy.chartModeCandles}
        </QuantButton>
        <QuantButton size="sm" variant="outline" asChild>
          <a href={tradingViewUrl} target="_blank" rel="noopener noreferrer">
            <span>{copy.chartOpenTradingView}</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </QuantButton>
        {!lockSymbol
          ? indices.map((item) => (
              <QuantButton
                key={item.symbol}
                size="sm"
                variant={symbol === item.symbol ? "default" : "outline"}
                onClick={() => onSymbolChange(item.symbol)}
              >
                {item.name}
              </QuantButton>
            ))
          : null}
      </div>
    </div>
  );
}
