"use client";

/**
 * @file apps/web/src/features/config/components/SourcesPanel.tsx
 * @description Displays configured public crawlable intelligence sources, live SSE crawl progress bar, and trigger.
 */

import { useCallback, useEffect, useState } from "react";
import {
  ApiRoute,
  CrawlJobStatus,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  QuantBadgeVariant,
  RealtimeEventType,
} from "@quant-ai/shared-types";
import {
  Heading,
  Progress,
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantTable,
  TableCell,
  TableRow,
  Text,
} from "@quant-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";
import { useRealtimeEvent } from "@/lib/use-realtime-events";

interface SourceRow {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly type: string;
  readonly permission: string;
  readonly reliability: string;
  readonly refreshMinutes: number;
  readonly enabled: boolean;
  readonly health: {
    readonly freshness: DataFreshness;
    readonly itemCount: number;
    readonly lastErrorMsg: string | null;
  };
}

interface CrawlJobSummary {
  readonly id: string;
  readonly status: CrawlJobStatus;
  readonly totalSources: number;
  readonly completedSources: number;
  readonly overallPct: number;
  readonly discoveredCount: number;
  readonly completedCount: number;
  readonly skippedCount: number;
  readonly failedCount: number;
  readonly currentSource: string | null;
}

function getApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(/\/+$/, "");
}

export function SourcesPanel() {
  const copy = UI_COPY.config.sources;
  const [sources, setSources] = useState<readonly SourceRow[]>([]);
  const [latestJob, setLatestJob] = useState<CrawlJobSummary | null>(null);
  const [crawling, setCrawling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSources = useCallback(async () => {
    try {
      const apiBase = getApiBase();
      const [srcRes, jobsRes] = await Promise.all([
        fetch(`${apiBase}${ApiRoute.SOURCES}`),
        fetch(`${apiBase}${ApiRoute.SOURCES_JOBS}`),
      ]);
      if (srcRes.ok) {
        setSources((await srcRes.json()) as SourceRow[]);
      }
      if (jobsRes.ok) {
        const jobs = (await jobsRes.json()) as CrawlJobSummary[];
        setLatestJob(jobs[0] ?? null);
      }
      setError(null);
    } catch {
      setError(copy.errorLoad);
    }
  }, [copy.errorLoad]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadSources();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadSources]);

  const handleProgress = useCallback((payload?: CrawlJobSummary) => {
    if (payload) {
      setLatestJob(payload);
    }
  }, []);

  const handleCompleted = useCallback(
    (payload?: CrawlJobSummary) => {
      if (payload) {
        setLatestJob(payload);
      }
      setCrawling(false);
      void loadSources();
    },
    [loadSources],
  );

  useRealtimeEvent<CrawlJobSummary>(RealtimeEventType.CRAWL_STARTED, handleProgress);
  useRealtimeEvent<CrawlJobSummary>(RealtimeEventType.CRAWL_PROGRESS, handleProgress);
  useRealtimeEvent<CrawlJobSummary>(RealtimeEventType.CRAWL_COMPLETED, handleCompleted);

  const handleRunCrawl = async () => {
    setCrawling(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBase()}${ApiRoute.SOURCES_CRAWL}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        setError(copy.errorCrawl);
        setCrawling(false);
        return;
      }
      setLatestJob((await res.json()) as CrawlJobSummary);
    } catch {
      setError(copy.errorCrawl);
      setCrawling(false);
    }
  };

  const isRunning =
    crawling ||
    latestJob?.status === CrawlJobStatus.QUEUED ||
    latestJob?.status === CrawlJobStatus.RUNNING;
  const pct = latestJob?.overallPct ?? 0;

  return (
    <section className="qa-stack">
      <div className="qa-account-head">
        <Heading as="h2" className="qa-section-title">
          {copy.heading}
        </Heading>
        <QuantButton onClick={handleRunCrawl} disabled={isRunning}>
          {isRunning ? copy.crawlingButton : copy.crawlButton}
        </QuantButton>
      </div>

      {latestJob ? (
        <QuantCard>
          <div className="qa-progress-head">
            <div className="qa-row-actions">
              <QuantBadge
                variant={
                  isRunning || latestJob.status === CrawlJobStatus.COMPLETED
                    ? QuantBadgeVariant.ACCENT
                    : QuantBadgeVariant.DEFAULT
                }
              >
                {latestJob.status}
              </QuantBadge>
              <Text variant="body-sm" color="muted">
                {latestJob.currentSource
                  ? `${copy.crawlingPrefix} ${latestJob.currentSource}`
                  : `${latestJob.completedSources}/${latestJob.totalSources} ${copy.sourcesSuffix}`}
              </Text>
            </div>
            <Text variant="body-sm" color="muted">
              {pct}%
            </Text>
          </div>

          <Progress value={pct} aria-label={copy.progressAriaLabel} />

          <div className="qa-progress-stats">
            <span>
              {copy.statTotal} <Text as="strong">{latestJob.discoveredCount}</Text>
            </span>
            <span>
              {copy.statCompleted} <Text as="strong">{latestJob.completedCount}</Text>
            </span>
            <span>
              {copy.statSkipped} <Text as="strong">{latestJob.skippedCount}</Text>
            </span>
            <span>
              {copy.statFailed} <Text as="strong">{latestJob.failedCount}</Text>
            </span>
          </div>
        </QuantCard>
      ) : null}

      {error ? (
        <Text variant="body-sm" className="qa-error">
          {error}
        </Text>
      ) : null}

      <QuantTable headers={copy.headers}>
        {sources.map((source) => (
          <TableRow key={source.id}>
            <TableCell>{source.name}</TableCell>
            <TableCell>{source.type}</TableCell>
            <TableCell>{source.permission}</TableCell>
            <TableCell>{source.reliability}</TableCell>
            <TableCell>
              {copy.everyPrefix} {source.refreshMinutes} {copy.minutesSuffix}
            </TableCell>
            <TableCell>
              <QuantBadge
                variant={
                  source.health.freshness === DataFreshness.LIVE
                    ? QuantBadgeVariant.ACCENT
                    : QuantBadgeVariant.DEFAULT
                }
              >
                {UI_COPY.freshness[source.health.freshness]}
              </QuantBadge>
            </TableCell>
          </TableRow>
        ))}
      </QuantTable>
    </section>
  );
}
