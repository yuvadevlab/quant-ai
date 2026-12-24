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
  QuantButton,
  QuantCard,
  QuantEmptyState,
  QuantPageHeader,
  QuantNotice,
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
import { UI_COPY } from "@/lib/ui-copy";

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
  { value: CallFilterTab.ALL, label: UI_COPY.tradingCalls.filters.all },
  { value: CallFilterTab.INTRADAY, label: UI_COPY.tradingCalls.filters.intraday },
  { value: CallFilterTab.SWING, label: UI_COPY.tradingCalls.filters.swing },
] as const;

export function TradingCallsPage() {
  const copy = UI_COPY.tradingCalls;
  const router = useRouter();
  const [calls, setCalls] = useState<readonly TradingCallRow[]>([]);
  const [filter, setFilter] = useState<CallFilterTab>(CallFilterTab.ALL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadCalls = useCallback(async () => {
    setLoading(true);
    setError(false);
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
      /\/+$/,
      "",
    );
    try {
      const res = await fetch(`${apiBase}${ApiRoute.PREDICTIONS}`);
      if (!res.ok) {
        setError(true);
        return;
      }
      const data = (await res.json()) as TradingCallRow[];
      setCalls(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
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
        eyebrow={copy.eyebrow}
        title={copy.title}
        subtitle={copy.subtitle}
        meta={`${filtered.length} calls`}
      />

      <div className="qa-row-actions">
        <QuantSegmentedTabs
          options={FILTER_OPTIONS}
          value={filter}
          onChange={setFilter}
          ariaLabel={copy.filters.ariaLabel}
        />
      </div>

      {error ? (
        <QuantNotice
          message={copy.error}
          role="alert"
          severity="error"
          trailing={
            <QuantButton variant="outline" onClick={() => void loadCalls()}>
              {copy.retry}
            </QuantButton>
          }
        />
      ) : loading ? (
        <QuantEmptyState title={copy.loadingTitle} description={copy.loadingDescription} />
      ) : filtered.length > 0 ? (
        <QuantTable headers={copy.headers}>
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
                <TableCell>
                  {call.targets[0]?.toFixed(2) ?? UI_COPY.dataStatus.unavailable}
                </TableCell>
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
        <QuantEmptyState title={copy.emptyTitle} description={copy.emptyDescription} />
      )}

      <div className="qa-grid-2">
        <QuantCard label={copy.howToReadLabel} meta={copy.howToReadDescription} />
        <QuantCard label={copy.riskLabel} meta={copy.riskDescription} />
      </div>
    </>
  );
}
