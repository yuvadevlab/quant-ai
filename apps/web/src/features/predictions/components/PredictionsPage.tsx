"use client";

/**
 * @file apps/web/src/features/predictions/components/PredictionsPage.tsx
 * @description Live predictions ledger matching FinAI's TransactionsPage layout with pinned header/toolbar and docked pagination.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { Radar, RefreshCw } from "lucide-react";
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
  QuantDataTable,
  QuantPageHeader,
  QuantTablePageContainer,
  Text,
} from "@quant-ai/ui";
import { PageGuideButton } from "@/features/shared/PageGuideButton";
import { PREDICTIONS_GUIDE } from "@/lib/page-guides";
import { UI_COPY } from "@/lib/ui-copy";
import { useRealtimeEvent } from "@/lib/use-realtime-events";
import { buildPredictionColumns, type PredictionTableRow } from "./predictions-columns";
import { PredictionsKpiStrip } from "./PredictionsKpiStrip";
import { PredictionsToolbar } from "./PredictionsToolbar";

const FILTER_ALL = "All";
const DEFAULT_PAGE_SIZE = 20;

function getApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(/\/+$/, "");
}

export function PredictionsPage() {
  const copy = UI_COPY.predictions;
  const router = useRouter();
  const [rows, setRows] = useState<readonly PredictionTableRow[]>([]);
  const [scanning, setScanning] = useState(false);
  const [scanPct, setScanPct] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [indexFilter, setIndexFilter] = useState(FILTER_ALL);
  const [statusFilter, setStatusFilter] = useState(FILTER_ALL);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const loadPredictions = useCallback(async () => {
    try {
      const res = await fetch(`${getApiBase()}${ApiRoute.PREDICTIONS}`);
      if (!res.ok) {
        setError(copy.errorLoad);
        return;
      }
      setRows((await res.json()) as PredictionTableRow[]);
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

  const columns = useMemo(() => buildPredictionColumns(copy.tableHeaders), [copy.tableHeaders]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (indexFilter !== FILTER_ALL && !row.symbol.toUpperCase().startsWith(indexFilter)) {
        return false;
      }
      if (statusFilter !== FILTER_ALL && row.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        row.symbol.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.strategyName.toLowerCase().includes(q)
      );
    });
  }, [rows, search, indexFilter, statusFilter]);

  const totalItems = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);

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
    <QuantTablePageContainer
      header={
        <>
          <QuantPageHeader
            title={copy.title}
            subtitle={copy.subtitle}
            action={
              <div className="qa-row-actions">
                <QuantButton
                  variant="outline"
                  onClick={handleRefresh}
                  disabled={refreshing || rows.length === 0}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  {refreshing ? copy.refreshingButton : copy.refreshButton}
                </QuantButton>
                <QuantButton onClick={handleScan} disabled={scanning}>
                  <Radar size={15} aria-hidden="true" />
                  {scanning ? copy.scanningButton : copy.scanButton}
                </QuantButton>
                <PageGuideButton guide={PREDICTIONS_GUIDE} />
              </div>
            }
          />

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

          {error ? (
            <Text variant="body-sm" className="qa-error">
              {error}
            </Text>
          ) : null}

          <PredictionsKpiStrip rows={rows} />

          <PredictionsToolbar
            search={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            indexFilter={indexFilter}
            onIndexFilterChange={(val) => {
              setIndexFilter(val);
              setPage(1);
            }}
            statusFilter={statusFilter}
            onStatusFilterChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
          />
        </>
      }
    >
      <QuantDataTable<PredictionTableRow>
        fillViewport
        data={pagedRows}
        columns={columns}
        rowKey={(row) => row.id}
        onRowClick={(row) => router.push(`${AppRoute.PREDICTIONS}/${row.id}`)}
        emptyState={
          <div className="qa-table-empty">
            <p className="qa-table-empty-title">{copy.emptyTitle}</p>
            <p className="qa-table-empty-desc">{copy.emptyDescription}</p>
            <QuantBadge variant={QuantBadgeVariant.ACCENT}>
              {UI_COPY.freshness[DataFreshness.UNAVAILABLE]}
            </QuantBadge>
          </div>
        }
        pagination={{
          currentPage: safePage,
          totalPages,
          pageSize,
          totalItems,
          onPageChange: (nextPage) => setPage(nextPage),
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          },
        }}
      />
    </QuantTablePageContainer>
  );
}
