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
import { PredictionsTableRow, type PredictionItem } from "./PredictionsTableRow";

function getApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(/\/+$/, "");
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
    const id = window.setTimeout(() => {
      void loadPredictions();
    }, 0);
    return () => window.clearTimeout(id);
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
            rows.map((row) => (
              <PredictionsTableRow
                key={row.id}
                row={row}
                onSelect={(id) => router.push(`${AppRoute.PREDICTIONS}/${id}`)}
              />
            ))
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
