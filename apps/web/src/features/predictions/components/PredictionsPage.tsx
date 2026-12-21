"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionsPage.tsx
 * @description Live predictions table with scan progress bar and navigation to /predictions/[id] detail pages.
 */

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ApiRoute,
  AppRoute,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  QuantBadgeVariant,
  RealtimeEventType,
} from "@quant-ai/shared-types";
import {
  Progress,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantPageHeader,
  QuantTable,
  TableCell,
  TableRow,
  Text,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { PREDICTIONS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useRealtimeEvent } from "@/lib/use-realtime-events";
import { formatOptionAction } from "../format-action";

interface PredictionItem {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly direction: string;
  readonly horizon: string;
  readonly status: string;
  readonly strategyName: string;
  readonly strategyVersion: string;
  readonly suggestedEntry: number;
  readonly currentPrice: number | null;
  readonly moveFromEntryPct: number | null;
  readonly stopLoss: number;
  readonly targets: readonly number[];
  readonly riskReward: number;
  readonly publishedAt: string;
  readonly freshness: string;
}

function getApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API
  ).replace(/\/+$/, "");
}

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function PredictionsPage() {
  const copy = UI_COPY.predictions;
  const router = useRouter();
  const [rows, setRows] = useState<readonly PredictionItem[]>([]);
  const [scanning, setScanning] = useState(false);
  const [scanPct, setScanPct] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPredictions = useCallback(async () => {
    try {
      const res = await fetch(`${getApiBase()}${ApiRoute.PREDICTIONS}`);
      if (!res.ok) {
        setError(copy.errorLoad);
        return;
      }
      setRows((await res.json()) as PredictionItem[]);
      setError(null);
    } catch {
      setError(copy.errorLoad);
    }
  }, [copy.errorLoad]);

  useEffect(() => {
    void loadPredictions();
  }, [loadPredictions]);

  useRealtimeEvent(RealtimeEventType.PREDICTIONS_UPDATED, loadPredictions);

  const handleScan = async () => {
    setScanning(true);
    setScanPct(25);
    setError(null);
    setSummary(null);

    const tick = window.setInterval(() => {
      setScanPct((prev) => (prev < 85 ? prev + 15 : prev));
    }, 350);

    try {
      const res = await fetch(`${getApiBase()}${ApiRoute.PREDICTIONS_SCAN}`, {
        method: "POST",
      });
      if (!res.ok) {
        setError(copy.errorScan);
        return;
      }
      const data = (await res.json()) as {
        scanned: number;
        created: number;
        skipped: number;
      };
      setScanPct(100);
      setSummary(
        `${copy.scanSummaryPrefix} ${data.scanned} qualified · +${data.created} published · ${data.skipped} skipped`,
      );
      await loadPredictions();
    } catch {
      setError(copy.errorScan);
    } finally {
      window.clearInterval(tick);
      window.setTimeout(() => {
        setScanning(false);
        setScanPct(0);
      }, 400);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      await fetch(`${getApiBase()}${ApiRoute.PREDICTIONS_REFRESH}`, {
        method: "POST",
      });
      await loadPredictions();
    } catch {
      setError(copy.errorLoad);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <>
      <QuantPageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        action={<PageGuideButton guide={PREDICTIONS_GUIDE} />}
      />

      <section className="qa-stack">
        <div className="qa-account-head">
          <h2 className="qa-section-title">{copy.tableHeading}</h2>
          <div className="qa-row-actions">
            <QuantButton
              variant="outline"
              onClick={handleRefresh}
              disabled={refreshing || rows.length === 0}
            >
              {refreshing ? copy.refreshingButton : copy.refreshButton}
            </QuantButton>
            <QuantButton onClick={handleScan} disabled={scanning}>
              {scanning ? copy.scanningButton : copy.scanButton}
            </QuantButton>
          </div>
        </div>

        {scanning ? (
          <QuantCard>
            <div className="qa-progress-head">
              <Text variant="body-sm" color="muted">
                {copy.scanningStatus}
              </Text>
              <Text variant="body-sm" color="muted">
                {scanPct}%
              </Text>
            </div>
            <Progress value={scanPct} aria-label={copy.scanProgressAria} />
          </QuantCard>
        ) : null}

        {summary ? (
          <Text variant="body-sm" color="muted">
            {summary}
          </Text>
        ) : null}

        {rows.length > 0 ? (
          <Text variant="body-sm" color="muted">
            {copy.clickRowHint}
          </Text>
        ) : null}

        {error ? (
          <Text variant="body-sm" className="qa-error">
            {error}
          </Text>
        ) : null}

        <QuantTable headers={copy.tableHeaders}>
          {rows.length > 0 ? (
            rows.map((row) => {
              const moveText =
                row.moveFromEntryPct !== null
                  ? `${row.moveFromEntryPct >= 0 ? "+" : ""}${row.moveFromEntryPct.toFixed(2)}%`
                  : "—";
              return (
                <TableRow
                  key={row.id}
                  className="qa-table-row-clickable"
                  onClick={() => router.push(`${AppRoute.PREDICTIONS}/${row.id}`)}
                >
                  <TableCell>{row.symbol}</TableCell>
                  <TableCell>
                    <QuantBadge variant={QuantBadgeVariant.ACCENT}>
                      {formatOptionAction(row.symbol, row.direction)}
                    </QuantBadge>
                  </TableCell>
                  <TableCell>{formatPrice(row.suggestedEntry)}</TableCell>
                  <TableCell>{formatPrice(row.currentPrice)}</TableCell>
                  <TableCell>{moveText}</TableCell>
                  <TableCell>{formatPrice(row.stopLoss)}</TableCell>
                  <TableCell>{formatPrice(row.targets[0] ?? null)}</TableCell>
                  <TableCell>
                    <QuantBadge
                      variant={
                        row.status === "TARGET_HIT" ||
                        row.status === "TRIGGERED"
                          ? QuantBadgeVariant.ACCENT
                          : QuantBadgeVariant.DEFAULT
                      }
                    >
                      {row.status}
                    </QuantBadge>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={copy.tableHeaders.length}>
                <div className="qa-table-empty">
                  <p className="qa-table-empty-title">{copy.emptyTitle}</p>
                  <p className="qa-table-empty-desc">{copy.emptyDescription}</p>
                  <QuantBadge variant={QuantBadgeVariant.ACCENT}>
                    {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
                  </QuantBadge>
                </div>
              </TableCell>
            </TableRow>
          )}
        </QuantTable>
      </section>
    </>
  );
}
