/**
 * @file apps/web/src/features/predictions/components/PredictionsKpiStrip.tsx
 * @description Compact 4-KPI summary strip showing published, active, target-hit, and stop-hit counts.
 */

import { useMemo } from "react";
import { PredictionStatus, ValueTone } from "@quant-ai/shared-types";
import { QuantCard, QuantCardGrid } from "@quant-ai/ui";
import type { PredictionTableRow } from "./predictions-columns";

export interface PredictionsKpiStripProps {
  readonly rows: readonly PredictionTableRow[];
}

export function PredictionsKpiStrip({ rows }: PredictionsKpiStripProps) {
  const kpis = useMemo(() => {
    let active = 0;
    let targetHit = 0;
    let stopHit = 0;
    for (const row of rows) {
      if (row.status === PredictionStatus.PUBLISHED || row.status === PredictionStatus.TRIGGERED) {
        active += 1;
      } else if (row.status === PredictionStatus.TARGET_HIT) {
        targetHit += 1;
      } else if (row.status === PredictionStatus.STOP_HIT) {
        stopHit += 1;
      }
    }
    return { total: rows.length, active, targetHit, stopHit };
  }, [rows]);

  return (
    <QuantCardGrid>
      <QuantCard label="Published" value={String(kpis.total)} />
      <QuantCard label="Active" value={String(kpis.active)} />
      <QuantCard
        label="Target Hit"
        value={String(kpis.targetHit)}
        valueTone={kpis.targetHit > 0 ? ValueTone.POSITIVE : undefined}
      />
      <QuantCard
        label="Stop Hit"
        value={String(kpis.stopHit)}
        valueTone={kpis.stopHit > 0 ? ValueTone.NEGATIVE : undefined}
      />
    </QuantCardGrid>
  );
}
