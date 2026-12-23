"use client";

/**
 * @file apps/web/src/features/trading-calls/components/TradingCallsPage.tsx
 * @description Curated trading calls view backed by live GET /api/v1/predictions linking into detail pages.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ApiRoute,
  AppRoute,
  CallHorizon,
  DEFAULT_SERVICE_URLS,
  PredictionStatus,
  RealtimeEventType,
} from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantCard,
  QuantEmptyState,
  QuantPageHeader,
  QuantSegmentedTabs,
  QuantTable,
  TableCell,
  TableRow,
} from "@quant-ai/ui";
import { formatHybridContract } from "@/features/predictions/format-action";
import {
  formatPredictionStatus,
  getPredictionStatusVariant,
} from "@/features/predictions/format-status";
import { useRealtimeEvent } from "@/lib/use-realtime-events";

interface TradingCallRow {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly horizon: string;
  readonly status: string;
  readonly strategyName: string;
  readonly suggestedEntry: number;
  readonly stopLoss: number;
  readonly targets: readonly number[];
}

enum CallFilterTab {
  ALL = "ALL",
  INTRADAY = "INTRADAY",
  SWING = "SWING",
}

const FILTER_OPTIONS = [
  { value: CallFilterTab.ALL, label: "All" },
  { value: CallFilterTab.INTRADAY, label: "Intraday" },
  { value: CallFilterTab.SWING, label: "Swing" },
] as const;

export function TradingCallsPage() {
  const router = useRouter();
  const [calls, setCalls] = useState<readonly TradingCallRow[]>([]);
  const [filter, setFilter] = useState<CallFilterTab>(CallFilterTab.ALL);

  const loadCalls = useCallback(async () => {
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
      /\/+$/,
      "",
    );
    try {
      const res = await fetch(`${apiBase}${ApiRoute.PREDICTIONS}`);
      if (res.ok) {
        setCalls((await res.json()) as TradingCallRow[]);
      }
    } catch {
      // Keep honest empty state when API is unreachable
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadCalls();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadCalls]);

  useRealtimeEvent(RealtimeEventType.PREDICTIONS_UPDATED, loadCalls);

  const filtered = useMemo(() => {
    const activeOnly = calls.filter(
      (c) => c.status === PredictionStatus.PUBLISHED || c.status === PredictionStatus.TRIGGERED,
    );
    if (filter === CallFilterTab.ALL) return activeOnly;
    const matchHorizon =
      filter === CallFilterTab.INTRADAY ? CallHorizon.INTRADAY : CallHorizon.SWING;
    return activeOnly.filter((c) => c.horizon === matchHorizon);
  }, [calls, filter]);

  return (
    <>
      <QuantPageHeader
        eyebrow="Curated opportunities"
        title="Trading calls"
        subtitle="A transparent view of live setups with entry triggers, stop levels, and invalidation conditions."
        meta={`${filtered.length} calls`}
      />

      <div className="qa-row-actions">
        <QuantSegmentedTabs
          options={FILTER_OPTIONS}
          value={filter}
          onChange={setFilter}
          ariaLabel="Filter calls by horizon"
        />
      </div>

      {filtered.length > 0 ? (
        <QuantTable headers={["Instrument", "Strategy", "Entry", "Stop-loss", "Target", "Status"]}>
          {filtered.map((call) => {
            const contract = formatHybridContract(call.symbol, call.name);
            return (
              <TableRow
                key={call.id}
                className="qa-table-row-clickable"
                onClick={() => router.push(`${AppRoute.PREDICTIONS}/${call.id}`)}
              >
                <TableCell>
                  <div className="qa-contract-cell">
                    <span className="qa-contract-primary">{contract.primary}</span>
                    {contract.subtext ? (
                      <span className="qa-contract-sub">{contract.subtext}</span>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>{call.strategyName}</TableCell>
                <TableCell>{call.suggestedEntry.toFixed(2)}</TableCell>
                <TableCell>{call.stopLoss.toFixed(2)}</TableCell>
                <TableCell>{call.targets[0]?.toFixed(2) ?? "—"}</TableCell>
                <TableCell>
                  <QuantBadge variant={getPredictionStatusVariant(call.status)}>
                    {formatPredictionStatus(call.status)}
                  </QuantBadge>
                </TableCell>
              </TableRow>
            );
          })}
        </QuantTable>
      ) : (
        <QuantEmptyState
          title="No trading calls published"
          description="Published opportunities appear here automatically from the scanner. Click Prediction tracker to run a live scan."
        />
      )}

      <div className="qa-grid-2">
        <QuantCard
          label="How to read a call"
          meta="Every setup states an entry trigger, stop-loss, and target. Click any row to open its full lifecycle detail view."
        />
        <QuantCard
          label="Risk reminder"
          meta="Not financial advice. Signal-quality scores describe deterministic ruleset alignment, not probability of profit."
        />
      </div>
    </>
  );
}
