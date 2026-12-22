"use client";

/**
 * @file apps/web/src/features/overview/components/IndexChartSummaryGrid.tsx
 * @description 6-stat summary grid (Open, Prev close, High, Low, 52-wk high/low) rendered below IndexChartCard.
 */

import { ChartStatKey } from "@quant-ai/shared-types";
import { UI_COPY } from "@/lib/ui-copy";
import { formatChartNum, type IndexSummaryStats } from "./index-chart.geometry";

export function IndexChartSummaryGrid({ summary }: { readonly summary: IndexSummaryStats }) {
  const labels = UI_COPY.liveAnalysis.chartStats;
  const items = [
    { key: ChartStatKey.OPEN, label: labels.open, value: summary.open },
    { key: ChartStatKey.PREV_CLOSE, label: labels.prevClose, value: summary.prevClose },
    { key: ChartStatKey.HIGH, label: labels.high, value: summary.high },
    { key: ChartStatKey.LOW, label: labels.low, value: summary.low },
    { key: ChartStatKey.WEEK_52_HIGH, label: labels.week52High, value: summary.week52High },
    { key: ChartStatKey.WEEK_52_LOW, label: labels.week52Low, value: summary.week52Low },
  ];

  return (
    <div className="qa-chart-stats-grid">
      {items.map((item) => (
        <div key={item.key} className="qa-chart-stat">
          <span className="qa-chart-stat-label">{item.label}</span>
          <span className="qa-chart-stat-value">{formatChartNum(item.value)}</span>
        </div>
      ))}
    </div>
  );
}
