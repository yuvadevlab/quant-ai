"use client";

/**
 * @file apps/web/src/features/news-intelligence/components/NewsIntelligencePage.tsx
 * @description News desk backed by the public-source crawler and indexed feed API.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  ApiRoute,
  DEFAULT_SERVICE_URLS,
  DataFreshness,
  NewsFeedType,
  QuantBadgeVariant,
  RealtimeEventType,
} from "@quant-ai/shared-types";
import type { NewsFeedResponse, NewsFeedItemDto } from "@quant-ai/shared-types";
import {
  QuantBadge,
  QuantButton,
  QuantCard,
  QuantEmptyState,
  QuantPageHeader,
  QuantNotice,
  QuantSegmentedTabs,
  Text,
} from "@quant-ai/ui";
import { useRealtimeEvent } from "@/lib/use-realtime-events";
import { UI_COPY } from "@/lib/ui-copy";
import { NEWS_GUIDE } from "@/lib/page-guides";
import { PageGuideButton } from "@/features/shared";

const COPY = UI_COPY.news;

const NEWS_TABS = [
  { value: NewsFeedType.ALL, label: COPY.filters.all },
  { value: NewsFeedType.MARKET, label: COPY.filters.market },
  { value: NewsFeedType.MACRO, label: COPY.filters.macro },
  { value: NewsFeedType.STOCKS, label: COPY.filters.stocks },
] as const;

function formatTimestamp(value: string | null, fallback: string): string {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

function matchesFilter(item: NewsFeedItemDto, filter: NewsFeedType): boolean {
  if (filter === NewsFeedType.ALL) return true;
  const category = item.symbols.length
    ? NewsFeedType.STOCKS
    : item.sectors.length
      ? NewsFeedType.MARKET
      : NewsFeedType.MACRO;
  return filter === category;
}

/** Renders indexed news with source metadata and crawl freshness. */
export function NewsIntelligencePage() {
  const [filter, setFilter] = useState<NewsFeedType>(NewsFeedType.ALL);
  const [feed, setFeed] = useState<NewsFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadNews = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_SERVICE_URLS.API).replace(
        /\/+$/,
        "",
      );
      const response = await fetch(`${apiBase}${ApiRoute.NEWS}`);
      if (!response.ok) {
        setFeed(null);
        setError(true);
        return;
      }
      setFeed((await response.json()) as NewsFeedResponse);
    } catch {
      setFeed(null);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadNews();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadNews]);

  const handleCrawlCompleted = useCallback(() => {
    void loadNews();
  }, [loadNews]);
  useRealtimeEvent(RealtimeEventType.CRAWL_COMPLETED, handleCrawlCompleted);

  const filteredItems = useMemo(
    () => (feed?.items ?? []).filter((item) => matchesFilter(item, filter)),
    [feed, filter],
  );

  return (
    <>
      <QuantPageHeader
        eyebrow={COPY.eyebrow}
        title={COPY.title}
        subtitle={COPY.subtitle}
        action={
          <>
            <PageGuideButton guide={NEWS_GUIDE} />
            <QuantButton variant="outline" onClick={() => void loadNews()} disabled={loading}>
              <RefreshCw size={15} aria-hidden="true" />
              {loading ? COPY.refreshing : COPY.refresh}
            </QuantButton>
          </>
        }
      />

      <div className="qa-news-toolbar">
        <QuantSegmentedTabs
          options={NEWS_TABS}
          value={filter}
          onChange={setFilter}
          ariaLabel={COPY.filterAriaLabel}
        />
        <div className="qa-row-actions">
          <QuantBadge
            variant={
              feed?.freshness === DataFreshness.LIVE
                ? QuantBadgeVariant.ACCENT
                : QuantBadgeVariant.DEFAULT
            }
          >
            {UI_COPY.freshness[feed?.freshness ?? DataFreshness.UNAVAILABLE]}
          </QuantBadge>
          <span className="qa-card-meta">
            {COPY.storyCountLabel}: {filteredItems.length}
          </span>
        </div>
      </div>

      {feed ? (
        <Text variant="body-sm" color="muted">
          {COPY.lastChecked}:{" "}
          {formatTimestamp(feed.checkedAt, UI_COPY.freshness[DataFreshness.UNAVAILABLE])}
        </Text>
      ) : null}

      <section className="qa-stack">
        {loading ? (
          <QuantEmptyState title={COPY.loading} description={COPY.filterExplanation} />
        ) : error ? (
          <QuantNotice
            message={COPY.errorLoad}
            role="alert"
            severity="error"
            trailing={
              <QuantButton variant="outline" onClick={() => void loadNews()}>
                {COPY.refresh}
              </QuantButton>
            }
          />
        ) : filteredItems.length === 0 ? (
          <QuantEmptyState
            title={feed?.items.length ? COPY.emptyFilterTitle : COPY.emptyTitle}
            description={feed?.items.length ? COPY.emptyFilterDescription : COPY.emptyDescription}
          />
        ) : (
          <div className="qa-news-feed">
            {filteredItems.map((item) => (
              <article key={item.id}>
                <QuantCard className="qa-news-story">
                  <div className="qa-news-story-meta">
                    <QuantBadge>{COPY.sourceReliability[item.reliability]}</QuantBadge>
                    <span>{formatTimestamp(item.publishedAt, COPY.publicationUnavailable)}</span>
                  </div>
                  <a
                    className="qa-news-story-title"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.title}
                  </a>
                  <Text className="qa-news-story-summary">
                    {item.summary ?? COPY.summaryUnavailable}
                  </Text>
                  <div className="qa-news-story-footer">
                    <span>
                      {COPY.sourceLabel}: {item.source}
                    </span>
                    {[...item.symbols, ...item.sectors].length > 0 ? (
                      <div className="qa-news-tags">
                        {item.symbols.map((symbol) => (
                          <QuantBadge key={`symbol-${symbol}`}>{symbol}</QuantBadge>
                        ))}
                        {item.sectors.map((sector) => (
                          <QuantBadge key={`sector-${sector}`}>{sector}</QuantBadge>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </QuantCard>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
